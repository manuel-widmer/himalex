import { asc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db/index'
import {
  cognateSets,
  cognateSetMembers,
  lexicalItems,
  languages,
  sources,
  meanings,
  formMeaningPairings,
} from '@/db/schema'

export type LanguageInfo = {
  id: number
  abbreviation: string
  name: string
  level: 'family' | 'meso' | 'language' | 'dialect'
  parentId: number | null
}

export type MemberRow = {
  id: number
  lexicalItemId: number
  lemma: string
  meaningGlosses: string[] // ✅ added
  membershipStatus: 'accepted' | 'speculative' | 'tentative'
  memberNotes: string | null

  languageId: number
  languageAbbreviation: string
  languageName: string
  languageLevel: LanguageInfo['level']
  languageParentId: number | null

  sourceId: number | null
  sourceBibkey: string | null
}

export type TreeNode = {
  language: LanguageInfo
  members: MemberRow[]
  children: TreeNode[]
}

function sortKey(l: LanguageInfo) {
  return (l.abbreviation || l.name || '').toLowerCase()
}

function buildPrunedTree(opts: {
  allLanguages: LanguageInfo[]
  members: MemberRow[]
  rootLanguageId?: number
}): TreeNode[] {
  const { allLanguages, members, rootLanguageId } = opts

  const byId = new Map<number, LanguageInfo>(allLanguages.map((l) => [l.id, l]))

  const membersByLang = new Map<number, MemberRow[]>()
  for (const m of members) {
    const arr = membersByLang.get(m.languageId) ?? []
    arr.push(m)
    membersByLang.set(m.languageId, arr)
  }

  const childrenByParent = new Map<number | null, number[]>()
  for (const l of allLanguages) {
    const key = l.parentId ?? null
    const arr = childrenByParent.get(key) ?? []
    arr.push(l.id)
    childrenByParent.set(key, arr)
  }

  for (const arr of childrenByParent.values()) {
    arr.sort((a, b) =>
      sortKey(byId.get(a)!).localeCompare(sortKey(byId.get(b)!)),
    )
  }

  const makeNode = (id: number): TreeNode | null => {
    const lang = byId.get(id)
    if (!lang) return null

    const childIds = childrenByParent.get(id) ?? []
    const children = childIds
      .map(makeNode)
      .filter((x): x is TreeNode => x != null)

    const node: TreeNode = {
      language: lang,
      members: membersByLang.get(id) ?? [],
      children,
    }

    // prune nodes with no members and no kept descendants
    if (node.members.length === 0 && node.children.length === 0) return null
    return node
  }

  if (rootLanguageId != null) {
    const root = makeNode(rootLanguageId)
    return root ? [root] : []
  }

  const rootIds = childrenByParent.get(null) ?? []
  return rootIds.map(makeNode).filter((x): x is TreeNode => x != null)
}

export async function getCognateSetMembersTree(
  cognateSetId: number,
  opts?: { rootLanguageId?: number },
) {
  const [cognateSet] = await db
    .select({
      id: cognateSets.id,
      himalexId: cognateSets.himalexId,
      stedtId: cognateSets.stedtId,
      notes: cognateSets.notes,
      createdAt: cognateSets.createdAt,
      updatedAt: cognateSets.updatedAt,
    })
    .from(cognateSets)
    .where(eq(cognateSets.id, cognateSetId))

  if (!cognateSet) return null

  // 1) Fetch members (one row per cognate-set membership)
  const rawMembers = await db
    .select({
      id: cognateSetMembers.id,
      lexicalItemId: lexicalItems.id,
      lemma: lexicalItems.lemma,
      membershipStatus: cognateSetMembers.membershipStatus,
      memberNotes: cognateSetMembers.notes,

      languageId: languages.id,
      languageAbbreviation: languages.abbreviation,
      languageName: languages.name,
      languageLevel: languages.level,
      languageParentId: languages.parentId,

      sourceId: cognateSetMembers.sourceId,
      sourceBibkey: sources.bibkey,
    })
    .from(cognateSetMembers)
    .innerJoin(
      lexicalItems,
      eq(cognateSetMembers.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(languages, eq(lexicalItems.languagesId, languages.id))
    .leftJoin(sources, eq(cognateSetMembers.sourceId, sources.id))
    .where(eq(cognateSetMembers.cognateSetsId, cognateSetId))
    .orderBy(asc(languages.abbreviation), asc(lexicalItems.lemma))

  // 2) Fetch meanings for the lexical items via formMeaningPairings, aggregated per lexicalItemId
  const lexicalItemIds = Array.from(
    new Set(rawMembers.map((m) => m.lexicalItemId)),
  )

  const meaningByLexicalItemId =
    lexicalItemIds.length === 0
      ? new Map<number, string[]>()
      : new Map<number, string[]>(
          (
            await db
              .select({
                lexicalItemId: formMeaningPairings.lexicalItemsId,
                glosses: sql<
                  string[]
                >`array_agg(distinct ${meanings.meaning} order by ${meanings.meaning})`,
              })
              .from(formMeaningPairings)
              .innerJoin(
                meanings,
                eq(formMeaningPairings.meaningsId, meanings.id),
              )
              .where(
                inArray(formMeaningPairings.lexicalItemsId, lexicalItemIds),
              )
              .groupBy(formMeaningPairings.lexicalItemsId)
          ).map((r) => [r.lexicalItemId, r.glosses ?? []]),
        )

  const members: MemberRow[] = rawMembers.map((m) => ({
    ...m,
    meaningGlosses: meaningByLexicalItemId.get(m.lexicalItemId) ?? [],
  }))

  // 3) Collect needed languages (member languages + ancestors)
  const seedIds = Array.from(new Set(members.map((m) => m.languageId)))

  const seen = new Set<number>()
  const needed = new Set<number>(seedIds)
  let frontier = seedIds.slice()

  while (frontier.length > 0) {
    const fetchIds = frontier.filter((id) => !seen.has(id))
    if (fetchIds.length === 0) break
    for (const id of fetchIds) seen.add(id)

    const rows: LanguageInfo[] = await db
      .select({
        id: languages.id,
        abbreviation: languages.abbreviation,
        name: languages.name,
        level: languages.level,
        parentId: languages.parentId,
      })
      .from(languages)
      .where(inArray(languages.id, fetchIds))

    const next: number[] = []
    for (const l of rows) {
      if (l.parentId != null && !seen.has(l.parentId)) {
        needed.add(l.parentId)
        next.push(l.parentId)
      }
    }
    frontier = next
  }

  const allLanguages: LanguageInfo[] =
    needed.size === 0
      ? []
      : await db
          .select({
            id: languages.id,
            abbreviation: languages.abbreviation,
            name: languages.name,
            level: languages.level,
            parentId: languages.parentId,
          })
          .from(languages)
          .where(inArray(languages.id, Array.from(needed)))

  // 4) Build pruned tree
  const tree = buildPrunedTree({
    allLanguages,
    members,
    rootLanguageId: opts?.rootLanguageId,
  })

  return { cognateSet, tree }
}

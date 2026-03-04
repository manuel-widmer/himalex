import { LanguageInfo } from '../queries/get-languages'
import { CognateSetMemberWithMeaning } from './add-meaning-to-raw-cognate-set-members'

export type TreeNode = {
  language: LanguageInfo
  members: CognateSetMemberWithMeaning[]
  children: TreeNode[]
}

function sortKey(l: LanguageInfo) {
  return (l.abbreviation || l.name || '').toLowerCase()
}

export function buildTree(opts: {
  allLanguages: LanguageInfo[]
  members: CognateSetMemberWithMeaning[]
  rootLanguageId?: number
}): TreeNode[] {
  const { allLanguages, members, rootLanguageId } = opts

  const byId = new Map<number, LanguageInfo>(allLanguages.map((l) => [l.id, l]))

  const membersByLang = new Map<number, CognateSetMemberWithMeaning[]>()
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

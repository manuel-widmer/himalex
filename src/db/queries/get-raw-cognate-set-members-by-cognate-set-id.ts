import { db } from '@/db/index'
import {
  cognateSetMembers,
  sources,
  languages,
  lexicalItems,
} from '@/db/schema'
import { asc, eq } from 'drizzle-orm'

export async function getRawCognateSetMembersByCognateSetId(
  cognateSetId: number,
) {
  const setMembers = await db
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
    .orderBy(asc(languages.name), asc(lexicalItems.lemma))

  return setMembers
}

export type RawCognateSetMember = Awaited<
  ReturnType<typeof getRawCognateSetMembersByCognateSetId>
>[number]

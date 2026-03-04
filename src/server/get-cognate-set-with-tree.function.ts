import { createServerFn } from '@tanstack/react-start'

import { getCognateSetByCognateSetId } from '@/db/queries/get-cognate-set-by-cognate-set-id'
import { getRawCognateSetMembersByCognateSetId } from '@/db/queries/get-raw-cognate-set-members-by-cognate-set-id'
import { getMeaningGlossesByLexicalItemIds } from '@/db/queries/get-meaning-glosses-by-lexical-item-id'
import { getLanguageClosure } from '@/db/queries/get-language-closure'

import { buildTree } from '@/db/helper/build-tree-structure'

export type GetCognateSetMembersTreeInput = {
  cognateSetId: number
  rootLanguageId?: number
}

export const getCognateSetMembersWithTreeFn = createServerFn({ method: 'GET' })
  .inputValidator(
    (data: { cognateSetId: number; rootLanguageId?: number }) => data,
  )
  .handler(async ({ data }) => {
    const { cognateSetId, rootLanguageId } = data

    const cognateSet = await getCognateSetByCognateSetId(cognateSetId)
    if (!cognateSet) return null

    const rawCognateSetMembers =
      await getRawCognateSetMembersByCognateSetId(cognateSetId)

    const lexicalItemIds = Array.from(
      new Set(
        rawCognateSetMembers.map(
          (rawCognateSetMember) => rawCognateSetMember.lexicalItemId,
        ),
      ),
    )
    const meaningByLexicalItemId =
      await getMeaningGlossesByLexicalItemIds(lexicalItemIds)

    const cognateSetMembersWithMeaning = rawCognateSetMembers.map(
      (rawCognateSetMember) => ({
        ...rawCognateSetMember,
        meaningGlosses:
          meaningByLexicalItemId.get(rawCognateSetMember.lexicalItemId) ?? [],
      }),
    )

    const seedLanguageIds = Array.from(
      new Set(cognateSetMembersWithMeaning.map((member) => member.languageId)),
    )
    const allLanguages = await getLanguageClosure(seedLanguageIds)

    const tree = buildTree({
      allLanguages,
      members: cognateSetMembersWithMeaning,
      rootLanguageId,
    })

    return { cognateSet, tree }
  })

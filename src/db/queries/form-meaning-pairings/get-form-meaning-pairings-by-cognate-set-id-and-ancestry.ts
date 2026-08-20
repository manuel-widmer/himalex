import { and, eq, inArray } from 'drizzle-orm'


import { getDescendantLanguageIds } from '../languages/get-descandant-language-ids-by-language-id'
import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import {
  cognateSetMembers,
  formMeaningPairings,
  languages,
  lexicalItems,
} from '@/db/schema'

export async function getFormMeainingPairingsByCognateSetIdAndAncestry(
  cognateSetId: number,
  languageId: number,
) {
  const languageIds = await getDescendantLanguageIds(languageId)

  return getFormMeaningPairingsBaseQuery()
    .where(
      and(
        eq(cognateSetMembers.cognateSetsId, cognateSetId),
        inArray(languages.id, languageIds),
      ),
    )
    .orderBy(languages.id, lexicalItems.id, formMeaningPairings.id)
}

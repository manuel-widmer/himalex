import { and, eq, inArray } from 'drizzle-orm'

import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import {
  cognateSetMembers,
  formMeaningPairings,
  languages,
  lexicalItems,
} from '@/db/schema'

export async function getFormMeaningPairingsByCognateSetIdAndLanguageIds(
  cognateSetId: number,
  languageIds: Array<number>,
) {
  return getFormMeaningPairingsBaseQuery()
    .where(
      and(
        eq(cognateSetMembers.cognateSetsId, cognateSetId),
        inArray(languages.id, languageIds),
      ),
    )
    .orderBy(languages.id, lexicalItems.id, formMeaningPairings.id)
}

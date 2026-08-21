import { and, eq, inArray } from 'drizzle-orm'

import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import { cognateSetMembers, languages } from '@/db/schema'

export function getFormMeaningPairingsByCognateSetIdsAndLanguageId(
  cognateSetIds: Array<number>,
  languageId: number,
) {
  return getFormMeaningPairingsBaseQuery().where(
    and(
      inArray(cognateSetMembers.cognateSetsId, cognateSetIds),
      eq(languages.id, languageId),
    ),
  )
}

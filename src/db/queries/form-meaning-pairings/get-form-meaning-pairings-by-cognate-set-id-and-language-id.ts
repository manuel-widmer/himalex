import { and, eq } from 'drizzle-orm'

import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import { cognateSetMembers, languages } from '@/db/schema'

export async function getFormMeaningPairingsByCognateSetIdAndLanguageId(
  cognateSetId: number,
  languageId: number,
) {
  return getFormMeaningPairingsBaseQuery().where(
    and(
      eq(cognateSetMembers.cognateSetsId, cognateSetId),
      eq(languages.id, languageId),
    ),
  )
}

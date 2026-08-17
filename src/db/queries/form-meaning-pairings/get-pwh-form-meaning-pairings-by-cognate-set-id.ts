import { and, eq } from 'drizzle-orm'

import { languages, cognateSetMembers } from '@/db/schema'
import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'

export async function getPwhFormMeaningPairingsByCognateSetId(
  cognateSetId: number,
) {
  return getFormMeaningPairingsBaseQuery().where(
    and(
      eq(cognateSetMembers.cognateSetsId, cognateSetId),
      eq(languages.abbreviation, 'PWH'),
    ),
  )
}

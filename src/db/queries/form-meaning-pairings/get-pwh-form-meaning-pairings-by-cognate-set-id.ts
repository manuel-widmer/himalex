import { and, eq } from 'drizzle-orm'

import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import { cognateSetMembers,languages } from '@/db/schema'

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

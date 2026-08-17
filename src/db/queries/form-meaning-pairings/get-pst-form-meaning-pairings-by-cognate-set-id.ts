import { and, eq, inArray } from 'drizzle-orm'

import { cognateSetMembers, languages } from '@/db/schema'
import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'

export function getPstFormMeainingPairingsByCognateSetIds(
  cognateSetIds: number[],
) {
  return getFormMeaningPairingsBaseQuery().where(
    and(
      inArray(cognateSetMembers.cognateSetsId, cognateSetIds),
      eq(languages.abbreviation, 'PST'),
    ),
  )
}

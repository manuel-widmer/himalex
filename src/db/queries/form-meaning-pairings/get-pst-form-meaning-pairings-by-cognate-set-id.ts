import { and, eq, inArray } from 'drizzle-orm'

import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import { cognateSetMembers, languages } from '@/db/schema'

export function getPstFormMeainingPairingsByCognateSetIds(
  cognateSetIds: Array<number>,
) {
  return getFormMeaningPairingsBaseQuery().where(
    and(
      inArray(cognateSetMembers.cognateSetsId, cognateSetIds),
      eq(languages.abbreviation, 'PST'),
    ),
  )
}

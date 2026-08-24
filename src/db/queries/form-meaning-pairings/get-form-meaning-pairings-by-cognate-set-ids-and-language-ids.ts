import { and, desc, inArray } from 'drizzle-orm'
import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import type { SQL } from 'drizzle-orm'

import {
  cognateSetMembers,
  formMeaningPairings,
  languages,
  lexicalItems,
} from '@/db/schema'

type OneOrMany<T> = T | ReadonlyArray<T>

type FormMeaningPairingFilters = {
  cognateSetIds?: OneOrMany<number>
  languageIds?: OneOrMany<number>
  orderBy?: 'default' | 'lemmaDescending'
}

function toArray<T>(value: OneOrMany<T>): ReadonlyArray<T> {
  return Array.isArray(value) ? value : ([value] as ReadonlyArray<T>)
}

export async function getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
  cognateSetIds,
  languageIds,
  orderBy = 'default',
}: FormMeaningPairingFilters = {}) {
  const normalizedCognateSetIds =
    cognateSetIds === undefined ? undefined : toArray(cognateSetIds)

  const normalizedLanguageIds =
    languageIds === undefined ? undefined : toArray(languageIds)

  if (
    normalizedCognateSetIds?.length === 0 ||
    normalizedLanguageIds?.length === 0
  ) {
    return []
  }

  const conditions: Array<SQL> = []

  if (normalizedCognateSetIds !== undefined) {
    conditions.push(
      inArray(cognateSetMembers.cognateSetsId, normalizedCognateSetIds),
    )
  }

  if (normalizedLanguageIds !== undefined) {
    conditions.push(inArray(languages.id, normalizedLanguageIds))
  }

  const query = getFormMeaningPairingsBaseQuery().where(and(...conditions))

  if (orderBy === 'lemmaDescending') {
    return query.orderBy(desc(lexicalItems.lemma))
  }

  return query.orderBy(languages.id, lexicalItems.id, formMeaningPairings.id)
}

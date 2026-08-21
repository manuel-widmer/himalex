import { desc, eq } from 'drizzle-orm'

import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'
import { languages, lexicalItems } from '@/db/schema'

export function getFormMeaningPairingsByLanguageId(languageId: number) {
  return getFormMeaningPairingsBaseQuery()
    .where(eq(languages.id, languageId))
    .orderBy(desc(lexicalItems.lemma))
}

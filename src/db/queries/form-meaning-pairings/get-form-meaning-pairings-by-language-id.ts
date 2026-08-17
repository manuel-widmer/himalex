import { desc, eq } from 'drizzle-orm'

import { languages, lexicalItems } from '@/db/schema'
import { getFormMeaningPairingsBaseQuery } from './get-form-meaning-pairings-base-query'

export function getFormMeainingPairingsByLanguageId(languageId: number) {
  return getFormMeaningPairingsBaseQuery()
    .where(eq(languages.id, languageId))
    .orderBy(desc(lexicalItems.lemma))
}

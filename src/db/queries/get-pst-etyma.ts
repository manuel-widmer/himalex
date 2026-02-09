import { desc, eq } from 'drizzle-orm'
import { db } from '@/db/index'
import {
  languages,
  lexicalItems,
  formMeaningPairings,
  meanings,
} from '@/db/schema'

export async function getPstEtyma() {
  return db
    .select({
      id: lexicalItems.id,
      lemma: lexicalItems.lemma,
      gloss: meanings.meaning,
    })
    .from(lexicalItems)
    .innerJoin(languages, eq(lexicalItems.languagesId, languages.id))
    .innerJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(meanings, eq(formMeaningPairings.meaningsId, meanings.id))
    .where(eq(languages.abbreviation, 'PST'))
    .orderBy(desc(lexicalItems.lemma))
}

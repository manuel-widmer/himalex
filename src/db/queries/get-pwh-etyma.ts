import { desc, eq } from 'drizzle-orm'

import { concepts, etyma, languages } from '../schema'
import { db } from '@/db/index.ts'

export async function getPwhEtyma() {
  return db
    .select({
      id: etyma.id,
      lemma: etyma.lemma,
      lemmaNormalized: etyma.lemmaNormalized,
      type: etyma.type,
      conceptId: concepts.id,
      gloss: concepts.gloss,
      language: languages.abbreviation,
    })
    .from(etyma)
    .innerJoin(concepts, eq(etyma.conceptId, concepts.id))
    .innerJoin(languages, eq(concepts.protoLanguageId, languages.id))
    .where(eq(languages.abbreviation, 'PWH'))
    .orderBy(desc(etyma.lemma))
}

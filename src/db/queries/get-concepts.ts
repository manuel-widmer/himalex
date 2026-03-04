import { asc } from 'drizzle-orm'
import { db } from '@/db/index'
import { concepts } from '@/db/schema'

export async function getConcepts() {
  return db
    .select({
      id: concepts.id,
      concept: concepts.concept,
    })
    .from(concepts)
    .orderBy(asc(concepts.concept))
}

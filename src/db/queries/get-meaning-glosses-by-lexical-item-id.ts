import { inArray, eq, sql } from 'drizzle-orm'
import { db } from '@/db/index'
import { formMeaningPairings, meanings } from '@/db/schema'

export async function getMeaningGlossesByLexicalItemIds(
  lexicalItemIds: number[],
) {
  if (lexicalItemIds.length === 0) return new Map<number, string[]>()

  const rows = await db
    .select({
      lexicalItemId: formMeaningPairings.lexicalItemsId,
      glosses: sql<
        string[]
      >`array_agg(distinct ${meanings.gloss} order by ${meanings.gloss})`,
    })
    .from(formMeaningPairings)
    .innerJoin(meanings, eq(formMeaningPairings.meaningsId, meanings.id))
    .where(inArray(formMeaningPairings.lexicalItemsId, lexicalItemIds))
    .groupBy(formMeaningPairings.lexicalItemsId)

  return new Map<number, string[]>(
    rows.map((row) => [row.lexicalItemId, row.glosses ?? []]),
  )
}

import { db } from '@/db/index'
import { cognateSets } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function getCognateSetByCognateSetId(cognateSetId: number) {
  const cognateSetRows = await db
    .select({
      id: cognateSets.id,
      himalexId: cognateSets.himalexId,
      stedtId: cognateSets.stedtId,
      notes: cognateSets.notes,
    })
    .from(cognateSets)
    .where(eq(cognateSets.id, cognateSetId))

  return cognateSetRows[0] ?? null
}

export type CognateSet = Awaited<ReturnType<typeof getCognateSetByCognateSetId>>

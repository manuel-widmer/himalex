import { eq } from 'drizzle-orm'

import { db } from '@/db'
import { cognateSetMembers } from '@/db/schema'

export async function getCognateSetIdsByLexicalItemId(lexicalItemId: number) {
  return db
    .select({
      cognateSetId: cognateSetMembers.cognateSetsId,
    })
    .from(cognateSetMembers)
    .where(eq(cognateSetMembers.lexicalItemsId, lexicalItemId))
}

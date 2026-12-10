import { createServerFn } from '@tanstack/react-start'
import { eq, inArray, sql } from 'drizzle-orm'

import { db } from '@/db'
import { languages, lexicalItems } from '@/db/schema'

export const getLexicalItemCountsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const [counts] = await db
      .select({
        attested: sql<number>`count(*) filter (
          where ${eq(languages.languageStatus, 'attested')}
            and ${inArray(languages.clade, [
              'Western West Himalayish',
              'Eastern West Himalayish',
            ])}
        )`.mapWith(Number),
        protoWestHimalayish: sql<number>`count(*) filter (
          where ${eq(languages.languageStatus, 'reconstructed')}
            and ${eq(languages.name, 'Proto-West Himalayish')}
        )`.mapWith(Number),
      })
      .from(lexicalItems)
      .innerJoin(languages, eq(languages.id, lexicalItems.languagesId))

    return counts
  },
)

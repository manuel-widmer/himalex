import { asc, eq } from 'drizzle-orm'
import { createFileRoute } from '@tanstack/react-router'

import { db } from '@/db' // adjust if your export is elsewhere (e.g. '@/db/index')
import { concepts, etyma, languages } from '@/db/schema'

export const Route = createFileRoute('/demo/api/pwh-etyma')({
  server: {
    handlers: {
      GET: async () => {
        const rows = await db
          .select({
            id: etyma.id,
            lemma: etyma.lemma,
            lemmaNormalized: etyma.lemmaNormalized,
            type: etyma.type,
            gloss: concepts.gloss,
            language: languages.abbreviation,
          })
          .from(etyma)
          .innerJoin(concepts, eq(etyma.conceptId, concepts.id))
          .innerJoin(languages, eq(concepts.protoLanguageId, languages.id))
          .where(eq(languages.abbreviation, 'PWH'))
          .orderBy(asc(etyma.lemma))

        return Response.json(rows)
      },
    },
  },
})

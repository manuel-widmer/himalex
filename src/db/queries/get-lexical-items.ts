import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import {
  lexicalItems,
  formMeaningPairings,
  forms,
  meanings,
  concepts,
  languages,
  sources,
  cognateSetMembers,
} from '@/db/schema'

export async function getLexicalItems() {
  const rows = await db
    .select({
      id: lexicalItems.id,
      lemma: lexicalItems.lemma,
      partOfSpeech: lexicalItems.partOfSpeech,
      notes: lexicalItems.notes,

      languageId: lexicalItems.languagesId,
      languageName: languages.name,
      languageAbbr: languages.abbreviation,

      sourceId: lexicalItems.sourceId,
      sourceBibkey: sources.bibkey,

      forms: sql<string[]>`
        array_remove(
          array_agg(distinct ${forms.form} order by ${forms.form}),
          null
        )
      `,

      meanings: sql<string[]>`
        array_remove(
          array_agg(distinct ${meanings.meaning} order by ${meanings.meaning}),
          null
        )
      `,

      concepts: sql<string[]>`
        array_remove(
          array_agg(distinct ${concepts.concept} order by ${concepts.concept}),
          null
        )
      `,

      cognateSetIds: sql<number[]>`
        array_remove(
          array_agg(distinct ${cognateSetMembers.cognateSetsId}
          order by ${cognateSetMembers.cognateSetsId}),
          null
        )
      `,
    })
    .from(lexicalItems)

    .innerJoin(languages, eq(lexicalItems.languagesId, languages.id))
    .innerJoin(sources, eq(lexicalItems.sourceId, sources.id))

    .leftJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .leftJoin(forms, eq(formMeaningPairings.formsId, forms.id))
    .leftJoin(meanings, eq(formMeaningPairings.meaningsId, meanings.id))
    .leftJoin(concepts, eq(meanings.conceptsId, concepts.id))

    .leftJoin(
      cognateSetMembers,
      eq(cognateSetMembers.lexicalItemsId, lexicalItems.id),
    )

    .groupBy(lexicalItems.id, languages.id, sources.id)
    .orderBy(languages.id, languages.name, lexicalItems.lemma)

  return rows.map((r) => ({
    ...r,
    forms: r.forms ?? [],
    meanings: r.meanings ?? [],
    concepts: r.concepts ?? [],
    cognateSetIds: r.cognateSetIds ?? [],
  }))
}

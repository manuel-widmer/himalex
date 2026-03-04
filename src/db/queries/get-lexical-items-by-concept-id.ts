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

export async function getLexicalItemsByConceptId(conceptId: number) {
  const rows = await db
    .select({
      id: lexicalItems.id,
      lemma: lexicalItems.lemma,
      partOfSpeech: lexicalItems.partOfSpeech,
      notes: lexicalItems.notes,
      concept: concepts.concept,
      cognateSetId: cognateSetMembers.cognateSetsId,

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
    })
    .from(lexicalItems)
    .innerJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(meanings, eq(formMeaningPairings.meaningsId, meanings.id))
    .innerJoin(concepts, eq(meanings.conceptsId, concepts.id))
    .leftJoin(forms, eq(formMeaningPairings.formsId, forms.id))
    .innerJoin(languages, eq(lexicalItems.languagesId, languages.id))
    .innerJoin(sources, eq(lexicalItems.sourceId, sources.id))
    .innerJoin(
      cognateSetMembers,
      eq(cognateSetMembers.lexicalItemsId, lexicalItems.id),
    )
    .where(eq(concepts.id, conceptId))
    .groupBy(
      lexicalItems.id,
      languages.id,
      sources.id,
      concepts.concept,
      cognateSetMembers.cognateSetsId,
    )

  return rows.map((row) => ({
    ...row,
    forms: row.forms ?? [],
    meanings: row.meanings ?? [],
  }))
}

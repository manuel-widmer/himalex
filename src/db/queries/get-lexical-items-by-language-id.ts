import { desc, eq } from 'drizzle-orm'
import { db } from '@/db/index'
import {
  cognateSetMembers,
  languages,
  lexicalItems,
  formMeaningPairings,
  forms,
  meanings,
  sources,
} from '@/db/schema'

export async function getLexicalItemsByLanguageId(languageId: number) {
  return db
    .select({
      id: lexicalItems.id,
      partOfSpeech: lexicalItems.partOfSpeech,
      reconstructionStatus: lexicalItems.reconstructionStatus,
      etymologicalStatus: lexicalItems.etymologicalStatus,
      etymologicalSource: lexicalItems.etymologicalSource,
      etymologicalRemark: lexicalItems.etymologicalRemarks,
      form: forms.form,
      gloss: meanings.gloss,
      cognateSetId: cognateSetMembers.cognateSetsId,
      languageAbbreviation: languages.abbreviation,
      languageName: languages.name,
      bibkey: sources.bibkey,
    })
    .from(lexicalItems)
    .innerJoin(languages, eq(lexicalItems.languagesId, languages.id))
    .innerJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(forms, eq(formMeaningPairings.formsId, forms.id))
    .innerJoin(meanings, eq(formMeaningPairings.meaningsId, meanings.id))
    .innerJoin(
      cognateSetMembers,
      eq(cognateSetMembers.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(sources, eq(lexicalItems.sourceId, sources.id))
    .where(eq(languages.id, languageId))
    .orderBy(desc(lexicalItems.lemma))
}

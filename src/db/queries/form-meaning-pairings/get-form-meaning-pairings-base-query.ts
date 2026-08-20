import { eq } from 'drizzle-orm'

import { db } from '@/db'
import {
  cognateSetMembers,
  cognateSets,
  formMeaningPairings,
  forms,
  languages,
  lexicalItems,
  meanings,
  sources,
} from '@/db/schema'

export function getFormMeaningPairingsBaseQuery() {
  return db
    .select({
      cognateSetId: cognateSetMembers.cognateSetsId,
      membershipStatus: cognateSetMembers.membershipStatus,
      stedtId: cognateSets.stedtId,

      form: forms.form,

      languageId: languages.id,
      languageAbbreviation: languages.abbreviation,
      languageName: languages.name,
      languageStatus: languages.languageStatus,

      id: lexicalItems.id,
      notes: lexicalItems.notes,
      etymologicalRemark: lexicalItems.etymologicalRemarks,
      etymologicalStatus: lexicalItems.etymologicalStatus,
      etymologicalSource: lexicalItems.etymologicalSource,
      reconstructionStatus: lexicalItems.reconstructionStatus,
      partOfSpeech: lexicalItems.partOfSpeech,

      gloss: meanings.gloss,

      bibkey: sources.bibkey,
    })
    .from(cognateSetMembers)
    .innerJoin(
      lexicalItems,
      eq(lexicalItems.id, cognateSetMembers.lexicalItemsId),
    )
    .innerJoin(cognateSets, eq(cognateSets.id, cognateSetMembers.cognateSetsId))
    .innerJoin(languages, eq(languages.id, lexicalItems.languagesId))
    .innerJoin(sources, eq(sources.id, lexicalItems.sourceId))
    .innerJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(forms, eq(forms.id, formMeaningPairings.formsId))
    .innerJoin(meanings, eq(meanings.id, formMeaningPairings.meaningsId))
}

export type FormMeainingPairingRow = Awaited<
  ReturnType<typeof getFormMeaningPairingsBaseQuery>
>[number]

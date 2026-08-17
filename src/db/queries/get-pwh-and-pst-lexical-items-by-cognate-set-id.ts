import { and, eq, inArray } from 'drizzle-orm'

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

export async function getPwhAndPstByCognateSetId(cognateSetId: number) {
  return db
    .select({
      id: lexicalItems.id,
      form: forms.form,
      gloss: meanings.gloss,
      cognateSetId: cognateSetMembers.cognateSetsId,
      stedtId: cognateSets.stedtId,

      languageId: languages.id,
      languageAbbreviation: languages.abbreviation,
      languageName: languages.name,

      bibkey: sources.bibkey,

      notes: lexicalItems.notes,
      etymologicalRemark: lexicalItems.etymologicalRemarks,
      etymologicalStatus: lexicalItems.etymologicalStatus,
      etymologicalSource: lexicalItems.etymologicalSource,
      reconstructionStatus: lexicalItems.reconstructionStatus,
      partOfSpeech: lexicalItems.partOfSpeech,

      membershipStatus: cognateSetMembers.membershipStatus,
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
    .where(
      and(
        eq(cognateSetMembers.cognateSetsId, cognateSetId),
        inArray(languages.abbreviation, ['PWH', 'PST']),
      ),
    )
}

export type EtymonRow = Awaited<
  ReturnType<typeof getPwhAndPstByCognateSetId>
>[number]

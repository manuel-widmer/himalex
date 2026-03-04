import { db } from '@/db/index'
import {
  cognateSets,
  cognateSetMembers,
  lexicalItems,
  languages,
  formMeaningPairings,
  forms,
  meanings,
} from '@/db/schema'
import { eq, sql } from 'drizzle-orm'

export async function getCognateSets() {
  const pst = db
    .select({
      cognateSetId: cognateSetMembers.cognateSetsId,
      pstForms: sql<string[]>`
        array_remove(array_agg(distinct ${forms.form}), null)
      `.as('pst_forms'),
      pstMeanings: sql<(string | null)[]>`
        array_remove(array_agg(distinct ${meanings.meaning}), null)
      `.as('pst_meanings'),
    })
    .from(cognateSetMembers)
    .innerJoin(
      lexicalItems,
      eq(lexicalItems.id, cognateSetMembers.lexicalItemsId),
    )
    .innerJoin(languages, eq(languages.id, lexicalItems.languagesId))
    .innerJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(forms, eq(forms.id, formMeaningPairings.formsId))
    .innerJoin(meanings, eq(meanings.id, formMeaningPairings.meaningsId))
    .where(eq(languages.abbreviation, 'PST'))
    .groupBy(cognateSetMembers.cognateSetsId)
    .as('pst')

  const pwh = db
    .select({
      cognateSetId: cognateSetMembers.cognateSetsId,
      pwhForms: sql<string[]>`
        array_remove(array_agg(distinct ${forms.form}), null)
      `.as('pwh_forms'),
      pwhMeanings: sql<(string | null)[]>`
        array_remove(array_agg(distinct ${meanings.meaning}), null)
      `.as('pwh_meanings'),
    })
    .from(cognateSetMembers)
    .innerJoin(
      lexicalItems,
      eq(lexicalItems.id, cognateSetMembers.lexicalItemsId),
    )
    .innerJoin(languages, eq(languages.id, lexicalItems.languagesId))
    .innerJoin(
      formMeaningPairings,
      eq(formMeaningPairings.lexicalItemsId, lexicalItems.id),
    )
    .innerJoin(forms, eq(forms.id, formMeaningPairings.formsId))
    .innerJoin(meanings, eq(meanings.id, formMeaningPairings.meaningsId))
    .where(eq(languages.abbreviation, 'PWH'))
    .groupBy(cognateSetMembers.cognateSetsId)
    .as('pwh')

  const result = await db
    .select({
      cognateSetId: cognateSets.id,
      pstForms: pst.pstForms,
      pstMeanings: pst.pstMeanings,
      pwhForms: pwh.pwhForms,
      pwhMeanings: pwh.pwhMeanings,
    })
    .from(cognateSets)
    .leftJoin(pst, eq(pst.cognateSetId, cognateSets.id))
    .leftJoin(pwh, eq(pwh.cognateSetId, cognateSets.id))

  return result
}

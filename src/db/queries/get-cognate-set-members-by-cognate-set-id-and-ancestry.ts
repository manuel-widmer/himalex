import { sql } from 'drizzle-orm'

import { db } from '@/db'
import type { EtymonRow } from './get-pwh-and-pst-lexical-items-by-cognate-set-id'

export async function getCognateSetMembersByCognateSetIdAndAncestry(
  cognateSetId: number,
  languageId: number,
): Promise<EtymonRow[]> {
  const result = await db.execute<EtymonRow>(sql`
    WITH RECURSIVE descendants AS (
      SELECT
        id,
        parent_id
      FROM languages
      WHERE id = ${languageId}

      UNION ALL

      SELECT
        child.id,
        child.parent_id
      FROM languages AS child
      INNER JOIN descendants AS parent
        ON child.parent_id = parent.id
    )

    SELECT
      lexical_items.id
        AS "id",

      forms.form
        AS "form",

      meanings.gloss
        AS "gloss",

      cognate_set_members.cognate_sets_id
        AS "cognateSetId",

      languages.id
        AS "languageId",

      languages.abbreviation
        AS "languageAbbreviation",

      languages.name
        AS "languageName",

      sources.bibkey
        AS "bibkey",

      lexical_items.notes
        AS "notes",

      lexical_items.etymological_remarks
        AS "etymologicalRemark",

      lexical_items.etymologica_status
        AS "etymologicalStatus",

      lexical_items.etymological_source
        AS "etymologicalSource",

      lexical_items.reconstruction_status
        AS "reconstructionStatus",

      lexical_items.part_of_speech
        AS "partOfSpeech",

      cognate_set_members.membership_status
        AS "membershipStatus"

    FROM cognate_set_members

    INNER JOIN lexical_items
      ON lexical_items.id =
        cognate_set_members.lexical_items_id

    INNER JOIN descendants
      ON descendants.id =
        lexical_items.languages_id

    INNER JOIN languages
      ON languages.id =
        lexical_items.languages_id

    INNER JOIN sources
      ON sources.id =
        lexical_items.source_id

    INNER JOIN form_meaning_pairings
      ON form_meaning_pairings.lexical_items_id =
        lexical_items.id

    INNER JOIN forms
      ON forms.id =
        form_meaning_pairings.forms_id

    INNER JOIN meanings
      ON meanings.id =
        form_meaning_pairings.meanings_id

    WHERE cognate_set_members.cognate_sets_id =
      ${cognateSetId}

    ORDER BY
      languages.id,
      lexical_items.id,
      form_meaning_pairings.id
  `)

  return result.rows
}

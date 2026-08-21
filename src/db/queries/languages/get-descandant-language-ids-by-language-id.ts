import { sql } from 'drizzle-orm'

import { db } from '@/db'

export async function getParentLanguageIdWithDescendantLanguageIds(
  languageId: number,
) {
  const result = await db.execute<{ id: number }>(sql`
    WITH RECURSIVE descendants AS (
      SELECT id
      FROM languages
      WHERE id = ${languageId}

      UNION ALL

      SELECT child.id
      FROM languages child
      INNER JOIN descendants parent
        ON child.parent_id = parent.id
    )

    SELECT id FROM descendants
  `)

  return result.rows.map((row) => row.id)
}

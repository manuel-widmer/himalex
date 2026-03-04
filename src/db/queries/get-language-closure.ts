import { sql } from 'drizzle-orm'
import { db } from '@/db/index'
import type { LanguageInfo } from './get-languages'

export async function getLanguageClosure(seedIds: number[]) {
  if (seedIds.length === 0) return []

  const placeholders = sql.join(
    seedIds.map((id) => sql`${id}`),
    sql`, `,
  )

  const result = await db.execute(sql<LanguageInfo>`
    with recursive lang_tree as (
      select
        l.id,
        l.abbreviation,
        l.name,
        l.iso_639_3 as "isocode",
        l.glottocode,
        l.level,
        l.parent_id as "parentId"
      from languages l
      where l.id in (${placeholders})

      union all

      select
        p.id,
        p.abbreviation,
        p.name,
        p.iso_639_3 as "isocode",
        p.glottocode,
        p.level,
        p.parent_id as "parentId"
      from languages p
      join lang_tree lt on lt."parentId" = p.id
      where lt."parentId" is not null
    )
    select distinct
      id,
      abbreviation,
      name,
      "isocode",
      glottocode,
      level,
      "parentId"
    from lang_tree
  `)

  return result.rows as LanguageInfo[]
}

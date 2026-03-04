import { asc } from 'drizzle-orm'
import { db } from '@/db/index'
import { languages } from '@/db/schema'

export async function getLanguages() {
  return db
    .select({
      id: languages.id,
      name: languages.name,
      abbreviation: languages.abbreviation,
      isocode: languages.iso_639_3,
      glottocode: languages.glottocode,
      level: languages.level,
      parentId: languages.parentId,
    })
    .from(languages)
    .orderBy(asc(languages.id))
}

export type LanguageInfo = Awaited<ReturnType<typeof getLanguages>>[number]

import { asc } from 'drizzle-orm'

import { db } from '@/db/index'
import { languages } from '@/db/schema'

export async function getLanguages() {
  return db
    .select({
      id: languages.id,
      name: languages.name,
      abbreviation: languages.abbreviation,
      isocode: languages.iso6393,
      glottocode: languages.glottocode,
      clade: languages.clade,
      languageStatus: languages.languageStatus,
      latitude: languages.latitude,
      longitude: languages.longitude,
    })
    .from(languages)
    .orderBy(asc(languages.id))
}

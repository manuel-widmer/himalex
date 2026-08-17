import type { EtymonRow } from '@/db/queries/get-pwh-and-pst-lexical-items-by-cognate-set-id'
import { getCitationIndex } from '@/server/services/bibliography'

export async function rowsToEtyma(rows: EtymonRow[]) {
  const citationIndex = await getCitationIndex()

  const lexicalItems: Record<
    number,
    {
      id: number
      forms: string[]
      gloss: string
      cognateSetIds: number[]
      stedtId: string | null
      languageAbbreviation: string
      languageName: string
      bibkey: string
      citation: string
      notes: string | null
      etymologicalRemark: string | null
      etymologicalStatus: EtymonRow['etymologicalStatus']
      etymologicalSource: string | null
      reconstructionStatus: EtymonRow['reconstructionStatus']
      partOfSpeech: EtymonRow['partOfSpeech']
    }
  > = {}

  for (const row of rows) {
    if (!lexicalItems[row.id]) {
      const citation = citationIndex.get(row.bibkey)

      lexicalItems[row.id] = {
        id: row.id,
        forms: [],
        gloss: row.gloss,
        cognateSetIds: [],
        stedtId: row.stedtId ?? null,
        languageAbbreviation: row.languageAbbreviation,
        languageName: row.languageName,
        bibkey: row.bibkey,
        citation: citation?.shortCitation ?? row.bibkey,
        notes: row.notes,
        etymologicalRemark: row.etymologicalRemark,
        etymologicalStatus: row.etymologicalStatus,
        etymologicalSource: row.etymologicalSource,
        reconstructionStatus: row.reconstructionStatus,
        partOfSpeech: row.partOfSpeech,
      }
    }

    const lexicalItem = lexicalItems[row.id]

    if (!lexicalItem.forms.includes(row.form)) {
      lexicalItem.forms.push(row.form)
    }

    if (!lexicalItem.cognateSetIds.includes(row.cognateSetId)) {
      lexicalItem.cognateSetIds.push(row.cognateSetId)
    }
  }

  return Object.values(lexicalItems).sort((a, b) => a.id - b.id)
}

export type Etymon = Awaited<ReturnType<typeof rowsToEtyma>>[number]

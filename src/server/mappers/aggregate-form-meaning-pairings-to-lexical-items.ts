import type { FormMeaningPairingRow } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-base-query'
import { getCitationIndex } from '@/server/services/bibliography'

export type LexicalItem = {
  id: number
  forms: Array<string>
  gloss: string
  cognateSetIds: Array<number>
  stedtId: string | null
  languageAbbreviation: string
  languageName: string
  languageId: number
  languageStatus: FormMeaningPairingRow['languageStatus']
  bibkey: string
  citation: string
  notes: string | null
  etymologicalRemark: string | null
  etymologicalStatus: FormMeaningPairingRow['etymologicalStatus']
  etymologicalSource: string | null
  reconstructionStatus: FormMeaningPairingRow['reconstructionStatus']
  partOfSpeech: FormMeaningPairingRow['partOfSpeech']
}

export async function aggregateFormMeaningPairingsToLexicalItems(
  rows: Array<FormMeaningPairingRow>,
) {
  const citationIndex = await getCitationIndex()

  const lexicalItems = new Map<number, LexicalItem>()

  for (const row of rows) {
    let lexicalItem = lexicalItems.get(row.id)

    if (!lexicalItem) {
      const citation = citationIndex.get(row.bibkey)

      lexicalItem = {
        id: row.id,
        forms: [],
        gloss: row.gloss,
        cognateSetIds: [],
        stedtId: row.stedtId ?? null,
        languageAbbreviation: row.languageAbbreviation,
        languageName: row.languageName,
        languageId: row.languageId,
        languageStatus: row.languageStatus,
        bibkey: row.bibkey,
        citation: citation?.shortCitation ?? row.bibkey,
        notes: row.notes,
        etymologicalRemark: row.etymologicalRemark,
        etymologicalStatus: row.etymologicalStatus,
        etymologicalSource: row.etymologicalSource,
        reconstructionStatus: row.reconstructionStatus,
        partOfSpeech: row.partOfSpeech,
      }

      lexicalItems.set(row.id, lexicalItem)
    }

    if (!lexicalItem.forms.includes(row.form)) {
      lexicalItem.forms.push(row.form)
    }

    if (!lexicalItem.cognateSetIds.includes(row.cognateSetId)) {
      lexicalItem.cognateSetIds.push(row.cognateSetId)
    }
  }

  return [...lexicalItems.values()].sort((a, b) => a.id - b.id)
}

import type { FormMeainingPairingRow } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-base-query'
import { getCitationIndex } from '@/server/services/bibliography'

export async function aggregateFormMeainingPairingsToLexicalItems(
  rows: FormMeainingPairingRow[],
) {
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
      languageId: number
      bibkey: string
      citation: string
      notes: string | null
      etymologicalRemark: string | null
      etymologicalStatus: FormMeainingPairingRow['etymologicalStatus']
      etymologicalSource: string | null
      reconstructionStatus: FormMeainingPairingRow['reconstructionStatus']
      partOfSpeech: FormMeainingPairingRow['partOfSpeech']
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
        languageId: row.languageId,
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

export type Etymon = Awaited<
  ReturnType<typeof aggregateFormMeainingPairingsToLexicalItems>
>[number]

import { createServerFn } from '@tanstack/react-start'

import { getLexicalItemsByLanguageId } from '@/db/queries/get-lexical-items-by-language-id'
import { getCitationIndex } from '@/server/services/bibliography'
import {
  EtymologicalStatus,
  PartOfSpeech,
  ReconstructionStatus,
} from '@/db/schema'

export const getLexicalItemsByLanguageIdFn = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { languageId: number }) => data)
  .handler(async ({ data }) => {
    const rows = await getLexicalItemsByLanguageId(data.languageId)
    const citationIndex = await getCitationIndex()

    const lexicalItems = rows.reduce<
      Record<
        number,
        {
          id: number
          forms: string[]
          gloss: string
          cognateSetIds: number[]
          languageAbbreviation: string
          languageName: string
          bibkey: string
          citation: string
          etymologicalRemark: string | null
          etymologicalStatus: EtymologicalStatus | null
          etymologicalSource: string | null
          reconstructionStatus: ReconstructionStatus | null
          partOfSpeech: PartOfSpeech | null
        }
      >
    >((acc, row) => {
      if (!acc[row.id]) {
        const citation = citationIndex.get(row.bibkey)

        acc[row.id] = {
          id: row.id,
          forms: [],
          gloss: row.gloss,
          cognateSetIds: [],
          languageAbbreviation: row.languageAbbreviation,
          languageName: row.languageName,
          bibkey: row.bibkey,
          citation: citation?.shortCitation ?? row.bibkey,
          etymologicalRemark: row.etymologicalRemark,
          etymologicalStatus: row.etymologicalStatus,
          etymologicalSource: row.etymologicalSource,
          reconstructionStatus: row.reconstructionStatus,
          partOfSpeech: row.partOfSpeech,
        }
      }

      if (row.form && !acc[row.id].forms.includes(row.form)) {
        acc[row.id].forms.push(row.form)
      }

      if (
        row.cognateSetId &&
        !acc[row.id].cognateSetIds.includes(row.cognateSetId)
      ) {
        acc[row.id].cognateSetIds.push(row.cognateSetId)
      }

      return acc
    }, {})

    return Object.values(lexicalItems).sort((a, b) => a.id - b.id)
  })

export type Etymon = Awaited<
  ReturnType<typeof getLexicalItemsByLanguageIdFn>
>[number]

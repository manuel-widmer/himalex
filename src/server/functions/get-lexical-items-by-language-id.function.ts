import { createServerFn } from '@tanstack/react-start'

import { getLexicalItemsByLanguageId } from '@/db/queries/get-lexical-items-by-language-id'
import { getCitationIndex } from '@/server/services/bibliography'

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
          cognateSetsId: number
          languageAbbreviation: string
          languageName: string
          bibkey: string
          citation: string
        }
      >
    >((acc, row) => {
      if (!acc[row.id]) {
        const citation = citationIndex.get(row.bibkey)

        acc[row.id] = {
          id: row.id,
          forms: [],
          gloss: row.gloss,
          cognateSetsId: row.cognateSetId,
          languageAbbreviation: row.languageAbbreviation,
          languageName: row.languageName,
          bibkey: row.bibkey,
          citation: citation?.shortCitation ?? row.bibkey,
        }
      }

      if (row.form && !acc[row.id].forms.includes(row.form)) {
        acc[row.id].forms.push(row.form)
      }

      return acc
    }, {})

    return Object.values(lexicalItems).sort((a, b) => a.id - b.id)
  })

export type Etymon = Awaited<
  ReturnType<typeof getLexicalItemsByLanguageIdFn>
>[number]
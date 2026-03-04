import { createServerFn } from '@tanstack/react-start'
import { getLexicalItemsByLanguageId } from '@/db/queries/get-lexical-items-by-language-id'

export const getLexicalItemsByLanguageIdFn = createServerFn({ method: 'GET' })
  .inputValidator((data: { languageId: number }) => data)
  .handler(async (ctx) => {
    const { languageId } = ctx.data

    const rows = await getLexicalItemsByLanguageId(languageId)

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
        }
      >
    >((acc, row) => {
      if (!acc[row.id]) {
        acc[row.id] = {
          id: row.id,
          forms: [],
          gloss: row.gloss,
          cognateSetsId: row.cognateSetId,
          languageAbbreviation: row.languageAbbreviation,
          languageName: row.languageName,
        }
      }

      if (row.form && !acc[row.id].forms.includes(row.form)) {
        acc[row.id].forms.push(row.form)
      }

      return acc
    }, {})

    const result = Object.values(lexicalItems).sort((a, b) => a.id - b.id)

    return result
  })

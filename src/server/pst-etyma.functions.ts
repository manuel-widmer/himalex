import { createServerFn } from '@tanstack/react-start'
import { getPstEtyma } from '@/db/queries/get-pst-etyma'

export const getPstEtymaFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    'use server'
    const rows = await getPstEtyma()

    const lexicalItems = rows.reduce<
      Record<
        number,
        {
          id: number
          forms: string[]
          gloss: string
        }
      >
    >((acc, row) => {
      if (!acc[row.id]) {
        acc[row.id] = {
          id: row.id,
          forms: [],
          gloss: row.gloss,
        }
      }

      if (row.lemma && !acc[row.id].forms.includes(row.lemma)) {
        acc[row.id].forms.push(row.lemma)
      }

      return acc
    }, {})

    return lexicalItems
  },
)

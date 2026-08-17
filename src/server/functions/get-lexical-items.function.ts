import { createServerFn } from '@tanstack/react-start'

import { getLexicalItems } from '@/db/queries/get-lexical-items'
import { getCitationIndex } from '@/server/services/bibliography'

export const getLexicalItemsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const lexicalItems = await getLexicalItems()
    const citationIndex = await getCitationIndex()

    return lexicalItems.map((lexicalItem) => {
      const citation = citationIndex.get(lexicalItem.sourceBibkey)

      return {
        ...lexicalItem,
        citation: citation?.shortCitation ?? lexicalItem.sourceBibkey,
      }
    })
  },
)

export type LexicalItem = Awaited<ReturnType<typeof getLexicalItemsFn>>[number]

import { createServerFn } from '@tanstack/react-start'
import { getLexicalItems } from '@/db/queries/get-lexical-items'

export const getLexicalItemsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const lexicalItems = await getLexicalItems()

    return lexicalItems
  },
)

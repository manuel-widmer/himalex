import { createServerFn } from '@tanstack/react-start'
import { getLexicalItemsByConceptId } from '@/db/queries/get-lexical-items-by-concept-id'

export const getLexicalItemsByConceptIdFn = createServerFn({ method: 'GET' })
  .inputValidator((data: { conceptId: number }) => data)
  .handler(async (ctx) => {
    const { conceptId } = ctx.data

    const rows = await getLexicalItemsByConceptId(conceptId)

    return rows
  })

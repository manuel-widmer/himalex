import { createServerFn } from '@tanstack/react-start'
import { getConcepts } from '@/db/queries/get-concepts'

export const getConceptsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const concepts = await getConcepts()

    return concepts
  },
)

import { createServerFn } from '@tanstack/react-start'
import { getCognateSets } from '@/db/queries/get-cognate-sets'

export const getCognateSetsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const cognateSets = await getCognateSets()

    return cognateSets
  },
)

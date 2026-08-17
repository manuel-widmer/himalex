import { createServerFn } from '@tanstack/react-start'
import { getCognateSets } from '@/db/queries/cognate-sets/get-cognate-sets'

export const getCognateSetsListFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const cognateSets = await getCognateSets()

    return cognateSets
  },
)

export type CognateSetListItem = Awaited<
  ReturnType<typeof getCognateSetsListFn>
>[number]

import { createServerFn } from '@tanstack/react-start'
import { getCognateSets } from '@/db/queries/get-cognate-sets'

export const getCognateSetListFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const cognateSets = await getCognateSets()

    return cognateSets
  },
)

export type CognateSetListItem = Awaited<
  ReturnType<typeof getCognateSetListFn>
>[number]

import { createFileRoute } from '@tanstack/react-router'

import { CognateSetListTable } from '@/features/cognate-set-list-table'
import { getCognateSetsListFn } from '@/server/functions/cognate-sets/get-cognate-set-list.function'

export const Route = createFileRoute('/cognate-sets/')({
  component: RouteComponent,
  loader: async () => {
    const data = await getCognateSetsListFn()

    return data
  },
})

function RouteComponent() {
  const cognateSets = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Cognate sets</h1>
      <p>
        This table offers an overview of all cognate sets stored in the
        database. They are represented here as a Proto-West Himalayish
        reconstruction together with its (potential) ancestral form in
        Proto-Sino-Tibetan. Click on a cognate set ID to be taken to the a
        detail view of the relevant cognate set.
      </p>
      <CognateSetListTable cognateSets={cognateSets} />
    </main>
  )
}

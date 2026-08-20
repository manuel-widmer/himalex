import { createFileRoute } from '@tanstack/react-router'

import { SourceOverviewTable } from '@/features/source-overview-table'
import { getCitationsListFn } from '@/server/functions/citations/get-citations-list.function'

export const Route = createFileRoute('/sources/')({
  component: RouteComponent,
  loader: () => getCitationsListFn(),
})

function RouteComponent() {
  const sources = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Languages</h1>

      <SourceOverviewTable sources={sources} />
    </main>
  )
}

import { getCitationsListFn } from '@/server/functions/citations/get-citations-list.function'
import { createFileRoute } from '@tanstack/react-router'
import { SourceTable } from '@/features/source-table'

export const Route = createFileRoute('/sources/')({
  component: RouteComponent,
  loader: () => getCitationsListFn(),
})

function RouteComponent() {
  const sources = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Languages</h1>

      <SourceTable sources={sources} />
    </main>
  )
}

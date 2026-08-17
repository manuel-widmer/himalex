import { createFileRoute } from '@tanstack/react-router'
import { getCognateSetListFn } from '@/server/functions/get-cognate-set-list.function'
import { CognateSetTable } from '@/features/cognate-set-table'

export const Route = createFileRoute('/cognate-sets/')({
  component: RouteComponent,
  loader: async () => {
    const data = await getCognateSetListFn()

    if (!data) throw new Error('No data found!')

    return data
  },
})

function RouteComponent() {
  const etyma = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Cognate sets</h1>

      <CognateSetTable etyma={etyma} />
    </main>
  )
}

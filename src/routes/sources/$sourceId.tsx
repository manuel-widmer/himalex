import { createFileRoute, notFound } from '@tanstack/react-router'

import { getFullCitationByBibkeyFn } from '@/server/functions/citations/get-full-citation-by-bibkey.function'

export const Route = createFileRoute('/sources/$sourceId')({
  loader: async ({ params }) => {
    const citation = await getFullCitationByBibkeyFn({
      data: params.sourceId,
    })

    if (!citation) {
      throw notFound()
    }

    return citation
  },
  component: RouteComponent,
})

function RouteComponent() {
  const citation = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <div>{citation}</div>
    </main>
  )
}

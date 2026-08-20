import { createFileRoute } from '@tanstack/react-router'

import { LexicalItemsOverviewTable } from '@/features/lexical-items-overview-table'
import { getLexicalItemsFn } from '@/server/functions/lexical-items/get-lexical-items.function'

export const Route = createFileRoute('/lexical-items/')({
  loader: async () => {
    const result = await getLexicalItemsFn()
    return result
  },
  component: RouteComponent,
})

export function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Lexical items</h1>
      <p>
        This table offers an overview of all lexical items stored in the
        database – both attested and reconstructed.
      </p>
      <LexicalItemsOverviewTable lexicalItems={data} />
    </main>
  )
}

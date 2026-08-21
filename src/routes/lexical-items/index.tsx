import { createFileRoute } from '@tanstack/react-router'

import { LexicalItemsListTable } from '@/features/lexical-items-list-table'
import { getLexicalItemsListFn } from '@/server/functions/lexical-items/get-lexical-items-list.function'

export const Route = createFileRoute('/lexical-items/')({
  loader: async () => {
    const result = await getLexicalItemsListFn()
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
      <LexicalItemsListTable lexicalItems={data} />
    </main>
  )
}

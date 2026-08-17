import { createFileRoute } from '@tanstack/react-router'
import { getLexicalItemsFn } from '@/server/functions/lexical-items/get-lexical-items.function'
import { LexicalItemsTable } from '@/features/lexical-items-table'

export const Route = createFileRoute('/etyma/')({
  loader: async () => {
    const result = await getLexicalItemsFn()
    if (!result) throw new Error('No data found')
    return result
  },
  component: RouteComponent,
})

export function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Etyma</h1>

      <LexicalItemsTable lexicalItems={data} />
    </main>
  )
}

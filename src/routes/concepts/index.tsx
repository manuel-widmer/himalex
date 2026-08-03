import { getConceptsFn } from '@/server/functions/get-concepts.function'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/concepts/')({
  loader: async () => getConceptsFn(),
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Semantic concepts</h1>

      <ul className="space-y-2">
        {data.map((concept) => (
          <li key={concept.id} className="rounded-lg border p-3 bg-white/5">
            <Link
              to="/concepts/$conceptId"
              params={{ conceptId: String(concept.id) }}
            >
              <div className="font-mono text-lg">{concept.concept}</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

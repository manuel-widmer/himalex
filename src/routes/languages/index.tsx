import { createFileRoute } from '@tanstack/react-router'
import { getLanguagesFn } from '@/server/get-languages.function'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/languages/')({
  loader: () => getLanguagesFn(),
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Languages</h1>

      <ul className="space-y-2">
        {data.map((language) => (
          <li key={language.id} className="rounded-lg border p-3 bg-white/5">
            <Link
              to="/etyma/$languageId"
              params={{ languageId: String(language.id) }}
              className="
                block rounded-lg border p-3
                bg-white/5
                transition
                hover:bg-white/10
                hover:shadow-md
                hover:-translate-y-0.5
              "
            >
              <div className="font-mono text-lg">{language.id}</div>
              <div className="text-sm opacity-80">'{language.name}'</div>
              <div className="text-sm opacity-80">
                '{language.abbreviation}'
              </div>
              <div className="text-sm opacity-80">'{language.glottocode}'</div>
              <div className="text-sm opacity-80">'{language.isocode}'</div>
              <div className="text-sm opacity-80">'{language.level}'</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

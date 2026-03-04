import { getLexicalItemsByLanguageIdFn } from '@/server/get-lexical-items-by-language-id.function'
import { createFileRoute } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/etyma/$languageId')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const languageId = Number(params.languageId)
    if (!Number.isFinite(languageId)) {
      throw new Error('Invalid languageId')
    }

    const data = await getLexicalItemsByLanguageIdFn({
      data: { languageId },
    })

    if (!data) throw new Error('Now data found!')

    return data
  },
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">{data[0].languageName} Etyma</h1>

      <ul className="space-y-2">
        {data.map((etymon) => (
          <Link
            to="/cognate-sets/$cognateSetId"
            params={{ cognateSetId: String(etymon.cognateSetsId) }}
            className="
                block rounded-lg border p-3
                bg-white/5
                transition
                hover:bg-white/10
                hover:shadow-md
                hover:-translate-y-0.5
              "
          >
            <li key={etymon.id} className="rounded-lg border p-3 bg-white/5">
              <div className="font-mono text-lg">
                {etymon.forms.join(
                  etymon.languageAbbreviation === 'PST' ? ' ⪤ ' : ' ~ ',
                )}
              </div>
              <div className="text-sm opacity-80">'{etymon.gloss}'</div>
            </li>
          </Link>
        ))}
      </ul>
    </div>
  )
}

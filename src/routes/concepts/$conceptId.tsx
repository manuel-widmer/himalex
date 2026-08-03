import { createFileRoute, Link } from '@tanstack/react-router'
import { getLexicalItemsByConceptIdFn } from '@/server/functions/get-lexical-items-by-concept-id.function'

export const Route = createFileRoute('/concepts/$conceptId')({
  loader: async ({ params }) => {
    const conceptId = Number(params.conceptId)
    if (!Number.isFinite(conceptId)) {
      throw new Error('Invalid conceptId')
    }

    const result = await getLexicalItemsByConceptIdFn({
      data: { conceptId },
    })

    if (!result) throw new Error('No data found')

    return result
  },
  component: RouteComponent,
})

function joinAlts(forms: string[] | null | undefined, sep: string) {
  const xs = (forms ?? []).filter((x) => x && x.trim())
  return xs.length ? xs.join(sep) : '—'
}

function joinMeanings(ms: (string | null)[] | null | undefined, p0: string) {
  const xs = (ms ?? []).filter((m): m is string => Boolean(m && m.trim()))
  return xs.length ? Array.from(new Set(xs)).join('; ') : '—'
}

function RouteComponent() {
  const data = Route.useLoaderData()
  const { conceptId } = Route.useParams()
  const id = Number(conceptId)

  if (!Number.isFinite(id)) return <div>Invalid conceptId</div>

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">
        Concept '{data[0].concept}' (#{id})
      </h1>

      {data.length === 0 ? (
        <div className="rounded-lg border p-3 bg-white/5">
          No lexical items found for this concept.
        </div>
      ) : (
        <ul className="space-y-2">
          {data.map((li) => {
            const formStr = joinAlts(
              li.forms,
              li.languageAbbr === 'PST' ? ' ⪤ ' : ' ~ ',
            )
            const meaningStr = joinMeanings(li.meanings, '; ')

            return (
              <li
                key={li.id}
                className="
                  block rounded-lg border p-3
                  bg-white/5
                  transition
                  hover:bg-white/10
                  hover:shadow-md
                  hover:-translate-y-0.5
                "
              >
                <Link
                  to="/cognate-sets/$cognateSetId"
                  params={{ cognateSetId: String(li.cognateSetId) }}
                  className="
                block rounded-lg border p-3
                bg-white/5
                transition
                hover:bg-white/10
                hover:shadow-md
                hover:-translate-y-0.5
              "
                >
                  <div className="font-mono text-lg italic">{formStr}</div>

                  <div className="text-sm opacity-80">‘{meaningStr}’</div>

                  <div className="text-xs mt-2 opacity-70 whitespace-nowrap">
                    Language: {li.languageName} ({li.languageAbbr})
                  </div>

                  {(li.partOfSpeech || li.sourceBibkey || li.notes) && (
                    <div className="mt-2 text-xs opacity-60 flex gap-3 flex-wrap">
                      <span>Part of Speech: {li.partOfSpeech ?? '∅'}</span>
                      <span>Source: {li.sourceBibkey}</span>
                    </div>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default RouteComponent

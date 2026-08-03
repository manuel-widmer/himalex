import { createFileRoute } from '@tanstack/react-router'
import { getCognateSetsFn } from '@/server/functions/get-cognate-sets.function'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/cognate-sets/')({
  loader: async () => await getCognateSetsFn(),
  component: RouteComponent,
})

function joinAlts(forms: string[] | null | undefined, sep: string) {
  const xs = (forms ?? []).filter(Boolean)
  return xs.length ? xs.join(sep) : null
}

function joinMeanings(ms: (string | null)[] | null | undefined) {
  const xs = (ms ?? []).filter((m): m is string => Boolean(m && m.trim()))
  return xs.length ? Array.from(new Set(xs)).join('; ') : null
}

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Cognate Sets</h1>

      <ul className="space-y-4">
        {data.map((set) => {
          const pst = joinAlts(set.pstForms, ' ⪤ ')
          const pwh = joinAlts(set.pwhForms, ' ~ ')
          const pstMeaning = joinMeanings(set.pstMeanings)
          const pwhMeaning = joinMeanings(set.pwhMeanings)

          return (
            <li
              key={set.cognateSetId}
              className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-sm hover:bg-white/10 transition"
            >
              <Link
                to="/cognate-sets/$cognateSetId"
                params={{ cognateSetId: String(set.cognateSetId) }}
                className="
                block rounded-lg border p-3
                bg-white/5
                transition
                hover:bg-white/10
                hover:shadow-md
                hover:-translate-y-0.5
              "
              >
                <div className="text-sm uppercase tracking-wide opacity-60 mb-3">
                  Cognate Set #{set.cognateSetId}
                </div>

                <div className="space-y-2 text-sm">
                  {/* PST */}
                  <div className="flex gap-3">
                    <span className="w-12 font-semibold opacity-70">PST</span>
                    {pst ? (
                      <span>
                        <span className="italic font-mono">{pst}</span>
                        {pstMeaning && (
                          <span className="opacity-70 ml-2">
                            ‘{pstMeaning}’
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="opacity-40">—</span>
                    )}
                  </div>

                  {/* PWH */}
                  <div className="flex gap-3">
                    <span className="w-12 font-semibold opacity-70">PWH</span>
                    {pwh ? (
                      <span>
                        <span className="italic font-mono">{pwh}</span>
                        {pwhMeaning && (
                          <span className="opacity-70 ml-2">
                            ‘{pwhMeaning}’
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="opacity-40">—</span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

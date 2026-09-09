import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Suspense, lazy } from 'react'

import type { EtymologicalStatus } from '@/db/schema'
import type { LexicalItem } from '@/server/mappers/aggregate-form-meaning-pairings-to-lexical-items'
import { CognateSetDetailsTable } from '@/features/cognate-set-details-table'
import { getCognateSetDetailsFn } from '@/server/functions/cognate-sets/get-cognate-set-details.function'
import { getLanguagesListFn } from '@/server/functions/languages/get-languages-list.function'

const statusColors = {
  genuine: 'var(--color-blue-600)',
  'possibly borrowed': 'var(--color-amber-600)',
  borrowed: 'var(--color-rose-600)',
} satisfies Record<EtymologicalStatus, string>

const noReflexColor = 'white'

const LanguageMap = lazy(() =>
  import('@/features/language-map').then((module) => ({
    default: module.LanguageMap,
  })),
)

export const Route = createFileRoute('/cognate-sets/$cognateSetId')({
  loader: async ({ params }) => {
    const [data, languages] = await Promise.all([
      getCognateSetDetailsFn({
        data: {
          cognateSetId: Number(params.cognateSetId),
        },
      }),
      getLanguagesListFn(),
    ])

    return { data, languages }
  },

  component: RouteComponent,
})

function RouteComponent() {
  const { data, languages } = Route.useLoaderData()
  const whLanguages = languages.filter(
    (language) =>
      language.clade === 'Western West Himalayish' ||
      language.clade === 'Eastern West Himalayish',
  )
  const reflexesByLanguage = new Map<number, Array<LexicalItem>>()
  for (const item of [...data.western.reflexes, ...data.eastern.reflexes]) {
    const reflexes = reflexesByLanguage.get(item.languageId) ?? []
    reflexes.push(item)
    reflexesByLanguage.set(item.languageId, reflexes)
  }

  function getReflexColor(languageId: number) {
    const reflexes = reflexesByLanguage.get(languageId)
    if (!reflexes) return noReflexColor

    const statuses = new Set(reflexes.map((item) => item.etymologicalStatus))
    return [...statuses]
      .sort()
      .map((status) => (status === null ? noReflexColor : statusColors[status]))
  }

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-3xl font-bold">
        Cognate set #{data.pwh[0].cognateSetIds} - PWH {data.pwh[0].forms} '
        {data.pwh[0].gloss}'
      </h1>
      <p>
        This view offers an overview of all attested reflexes of PWH{' '}
        {data.pwh[0].forms} '{data.pwh[0].gloss}' in WWH and EWH languages and –
        if present – its (potential) ancenstral form in PST.
      </p>
      <section className="mb-8">
        {data.western.reconstruction && (
          <h2 className="text-2xl font-bold">
            PWWH {data.western.reconstruction.forms} '
            {data.western.reconstruction.gloss}'
          </h2>
        )}

        <CognateSetDetailsTable lexicalItems={data.western.reflexes} />
      </section>
      {data.eastern.reconstruction && (
        <section className="mb-8">
          <h2 className="text-2xl font-bold">
            PEWH {data.eastern.reconstruction.forms} '
            {data.eastern.reconstruction.gloss}'
          </h2>

          <CognateSetDetailsTable lexicalItems={data.eastern.reflexes} />
        </section>
      )}
      <section className="mb-8 space-y-2">
        <h2 className="text-2xl font-bold">Reflex distribution</h2>
        <ul className="flex flex-wrap gap-4 text-sm">
          {[
            ...Object.entries(statusColors),
            ['No attested reflex', noReflexColor],
          ].map(([label, color]) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className="inline-block size-3 border border-slate-400"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              {label}
            </li>
          ))}
        </ul>
        <p className="text-sm">
          Split markers show the colors of both etymological statuses.
        </p>
        <ClientOnly fallback={<div className="h-125 w-full" />}>
          <Suspense fallback={<div>Loading map…</div>}>
            <LanguageMap
              languages={whLanguages}
              renderPopupContent={(language) => {
                const reflexes = reflexesByLanguage.get(language.id)
                return reflexes ? (
                  <ul>
                    {reflexes.map((item) => (
                      <li key={item.id}>
                        <span className="italic">{item.forms.join(', ')}</span>
                        {'  '}'{item.gloss}' (
                        {item.etymologicalStatus ?? 'Unspecified status'})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul>No attested reflexes for this cognate set.</ul>
                )
              }}
              getMarkerColor={(language) => getReflexColor(language.id)}
            />
          </Suspense>
        </ClientOnly>
      </section>
      {data.pwh[0].notes && <section>Notes: {data.pwh[0].notes}</section>}{' '}
      <section className="mb-8">
        <h2 className="text-2xl font-bold">Related PST reconstructions</h2>

        {data.pst.length > 0 ? (
          data.pst.map((pst) => (
            <div key={pst.id} className="flex items-center gap-4">
              <span>
                PST {pst.forms.join(' ⪤ ')} '{pst.gloss}'
              </span>

              {pst.stedtId && (
                <a
                  href={`https://stedtdb.johnblowe.com/etymon/${pst.stedtId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  STEDT #{pst.stedtId}
                  <ArrowRight className="size-4 shrink-0" />
                </a>
              )}
            </div>
          ))
        ) : (
          <p>
            There are not PST reconstructions available for this cognate set.
          </p>
        )}
      </section>
    </main>
  )
}

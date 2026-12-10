import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Suspense, lazy } from 'react'

import type { EtymologicalStatus } from '@/db/schema'
import type { LexicalItem } from '@/server/mappers/aggregate-form-meaning-pairings-to-lexical-items'
import { CognateSetDetailsTable } from '@/features/cognate-set-details-table'
import { LanguageMapLegend } from '@/features/language-map-legend'
// import { FormattedNote } from '@/features/formatted-note'
import { getCitationsListFn } from '@/server/functions/citations/get-citations-list.function'
import { getCognateSetDetailsFn } from '@/server/functions/cognate-sets/get-cognate-set-details.function'
import { getLanguagesListFn } from '@/server/functions/languages/get-languages-list.function'

const statusColors = {
  genuine: 'var(--color-blue-500)',
  'possibly borrowed': 'var(--color-amber-500)',
  borrowed: 'var(--color-rose-500)',
} satisfies Record<EtymologicalStatus, string>

const noReflexColor = 'var(--color-gray-300)'

const LanguageMap = lazy(() =>
  import('@/features/language-map').then((module) => ({
    default: module.LanguageMap,
  })),
)

export const Route = createFileRoute('/cognate-sets/$cognateSetId')({
  loader: async ({ params }) => {
    const [data, languages, citations] = await Promise.all([
      getCognateSetDetailsFn({
        data: {
          cognateSetId: Number(params.cognateSetId),
        },
      }),
      getLanguagesListFn(),
      getCitationsListFn(),
    ])

    return { data, languages, citations }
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
        <LanguageMapLegend
          statusColors={[
            ...Object.entries(statusColors),
            ['no attested reflex', noReflexColor],
          ]}
        />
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
      {/* {data.pwh[0].notes && (
        <section className="space-y-2">
          <h2 className="text-2xl font-bold">Notes</h2>
          <p className="whitespace-pre-line">
            <FormattedNote citations={citations}>
              {data.pwh[0].notes}
            </FormattedNote>
          </p>
        </section>
      )} */}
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

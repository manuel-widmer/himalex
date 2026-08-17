import { createFileRoute } from '@tanstack/react-router'

import { getCognateSetDetailsFn } from '@/server/functions/get-cognate-set-details.function'
import { CognateSetEtymaTable } from '@/features/cognate-set-etyma-table'
import { ArrowRight } from 'lucide-react'

export const Route = createFileRoute('/cognate-sets/$cognateSetId')({
  loader: ({ params }) =>
    getCognateSetDetailsFn({
      data: {
        cognateSetId: Number(params.cognateSetId),
      },
    }),

  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      {data.pwh && (
        <h1 className="text-3xl font-bold">
          PWH {data.pwh.forms} '{data.pwh.gloss}'
        </h1>
      )}
      <section className="mb-8">
        <h2 className="text-2xl font-bold">PST reconstructions</h2>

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
      </section>{' '}
      {data.western.reconstruction && (
        <section className="mb-8">
          {data.pwh && (
            <h2 className="text-2xl font-bold">
              PWWH {data.western.reconstruction.forms} '
              {data.western.reconstruction.gloss}'
            </h2>
          )}

          <CognateSetEtymaTable etyma={data.western.reflexes} />
        </section>
      )}
      {data.eastern.reconstruction && (
        <section className="mb-8">
          <h2 className="text-2xl font-bold">
            PEWH {data.eastern.reconstruction.forms} '
            {data.eastern.reconstruction.gloss}'
          </h2>

          <CognateSetEtymaTable etyma={data.eastern.reflexes} />
        </section>
      )}
      {data.pwh && data.pwh.notes && <section>Notes: {data.pwh.notes}</section>}
    </main>
  )
}

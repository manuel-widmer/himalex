import { createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

import { CognateSetDetailsTable } from '@/features/cognate-set-details-table'
import { getCognateSetMembersByCognateSetIdFn } from '@/server/functions/cognate-sets/get-cognate-set-members-by-cognate-set-id.function'

export const Route = createFileRoute('/cognate-sets/$cognateSetId')({
  loader: ({ params }) =>
    getCognateSetMembersByCognateSetIdFn({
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

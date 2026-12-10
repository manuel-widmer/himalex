import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { Suspense, lazy } from 'react'

import type { Language } from '../../server/functions/languages/get-languages-list.function'
import { LanguageListTable } from '@/features/language-list-table'
import { LanguageMapLegend } from '@/features/language-map-legend'
import { getLanguagesListFn } from '@/server/functions/languages/get-languages-list.function'

const LanguageMap = lazy(() =>
  import('@/features/language-map').then((module) => ({
    default: module.LanguageMap,
  })),
)

export const Route = createFileRoute('/languages/')({
  loader: () => getLanguagesListFn(),
  component: RouteComponent,
})

function RouteComponent() {
  const languages = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Languages</h1>

      <p>
        This table gives an overview of all languages included in the database.
        Click on a language name to view all lexical items recorded for that
        language. Clicking on a Glottocode or an ISO 639-3 code takes you to the
        corresponding entry in Glottolog or the ISO 639-3 registry.
      </p>

      <LanguageListTable languages={languages satisfies Array<Language>} />

      <div className="space-y-2">
        <LanguageMapLegend />
        <ClientOnly fallback={<div className="h-125 w-full" />}>
          <Suspense fallback={<div>Loading map…</div>}>
            <LanguageMap languages={languages} />
          </Suspense>
        </ClientOnly>
      </div>
    </main>
  )
}

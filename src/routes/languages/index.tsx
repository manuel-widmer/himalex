import { createFileRoute } from '@tanstack/react-router'

import type { Language } from '../../server/functions/languages/get-languages-list.function'
import { LanguageListTable } from '@/features/language-list-table'
import { getLanguagesListFn } from '@/server/functions/languages/get-languages-list.function'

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
        This table offers an overview of all languages used for this database.
        Click on a language name to view all lexical items of the relevant
        language.
      </p>
      <LanguageListTable languages={languages satisfies Array<Language>} />
    </main>
  )
}

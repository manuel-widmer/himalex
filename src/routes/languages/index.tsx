import { createFileRoute } from '@tanstack/react-router'
import { type Language } from '../../server/functions/get-languages.function'
import { LanguageTable } from '@/features/language-table'
import { getLanguagesFn } from '@/server/functions/get-languages.function'

export const Route = createFileRoute('/languages/')({
  loader: () => getLanguagesFn(),
  component: RouteComponent,
})

function RouteComponent() {
  const languages = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Languages</h1>

      <LanguageTable languages={languages satisfies Language[]} />
    </main>
  )
}

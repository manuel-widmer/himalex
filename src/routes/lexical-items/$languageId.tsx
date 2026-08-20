import { createFileRoute } from '@tanstack/react-router'

import { LexicalItemsLanguageOverviewTable } from '@/features/lexical-items-language-overview-table'
import { getLexicalItemsByLanguageIdFn } from '@/server/functions/lexical-items/get-lexical-items-by-language-id.function'

export const Route = createFileRoute('/lexical-items/$languageId')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const languageId = Number(params.languageId)
    if (!Number.isFinite(languageId)) {
      throw new Error('Invalid languageId')
    }

    const data = await getLexicalItemsByLanguageIdFn({
      data: { languageId },
    })

    return data
  },
})

function RouteComponent() {
  const lexicalItems = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">
        Overview of {lexicalItems[0].languageName} lexical items
      </h1>
      <p>
        This table offers an overview of all {lexicalItems[0].languageName}{' '}
        lexical items stored in the database. You can click on a source to the
        get the full citation for a given lexical item or a cognate set to get
        the relevant PWH reconstruction with its reflexes.
      </p>
      <LexicalItemsLanguageOverviewTable lexicalItems={lexicalItems} />
    </main>
  )
}

import { LanguageEtymaTable } from '@/features/language-etyma-table'
import { getLexicalItemsByLanguageIdFn } from '@/server/functions/lexical-items/get-lexical-items-by-language-id.function'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/etyma/$languageId')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const languageId = Number(params.languageId)
    if (!Number.isFinite(languageId)) {
      throw new Error('Invalid languageId')
    }

    const data = await getLexicalItemsByLanguageIdFn({
      data: { languageId },
    })

    if (!data) throw new Error('No data found!')

    return data
  },
})

function RouteComponent() {
  const etyma = Route.useLoaderData()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">{etyma[0].languageName} etyma</h1>

      <LanguageEtymaTable etyma={etyma} />
    </main>
  )
}

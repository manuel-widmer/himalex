import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/demo/languages')({
  component: RouteComponent,
})

type Language = {
  id: number
  name: string
  abbreviation: string
  isocode: string | null
  glottocode: string
  level: string
}

function RouteComponent() {
  const {
    data = [],
    isLoading,
    error,
  } = useQuery<Language[]>({
    queryKey: ['languages'],
    queryFn: async () => {
      const res = await fetch('/demo/api/get-languages')
      if (!res.ok) throw new Error(await res.text())
      return res.json()
    },
    initialData: [],
  })

  if (isLoading) return <div>Loading languages ...</div>
  if (error) return <div>Failed to load languages</div>

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Languages</h1>

      <ul className="space-y-2">
        {data.map((language) => (
          <li key={language.id} className="rounded-lg border p-3 bg-white/5">
            <div className="font-mono text-lg">{language.id}</div>
            <div className="text-sm opacity-80">'{language.name}'</div>
            <div className="text-sm opacity-80">'{language.abbreviation}'</div>
            <div className="text-sm opacity-80">'{language.glottocode}'</div>
            <div className="text-sm opacity-80">'{language.isocode}'</div>
            <div className="text-sm opacity-80">'{language.level}'</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/demo/pwh-etyma')({
  component: RouteComponent,
})

type Etymon = {
  id: number
  lemma: string | null
  lemmaNormalized: string | null
  type: 'primary' | 'allofam'
  gloss: string
  language: string
}

function RouteComponent() {
  const {
    data = [],
    isLoading,
    error,
  } = useQuery<Etymon[]>({
    queryKey: ['pwh-etyma'],
    queryFn: async () => {
      const res = await fetch('/demo/api/pwh-etyma')
      if (!res.ok) throw new Error(await res.text())
      return res.json()
    },
    initialData: [],
  })

  if (isLoading) return <div>Loading PWH etyma…</div>
  if (error) return <div>Failed to load etyma</div>

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">PWH Etyma</h1>

      <ul className="space-y-2">
        {data.map((etymon) => (
          <li key={etymon.id} className="rounded-lg border p-3 bg-white/5">
            <div className="font-mono text-lg">{etymon.lemma ?? '∅'}</div>
            <div className="text-sm opacity-80">'{etymon.gloss}'</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

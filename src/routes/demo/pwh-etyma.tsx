import { createFileRoute } from '@tanstack/react-router'
import { getPstEtymaFn } from '@/server/pst-etyma.functions'

type Etymon = {
  id: number
  forms: string[]
  gloss: string
}

export const Route = createFileRoute('/demo/pwh-etyma')({
  loader: () => getPstEtymaFn(),
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData() as Etymon[]

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">PST Etyma</h1>

      <ul className="space-y-2">
        {data.map((etymon) => (
          <li key={etymon.id} className="rounded-lg border p-3 bg-white/5">
            <div className="font-mono text-lg">
              {etymon.forms.length ? etymon.forms.join(' ⪤ ') : '∅'}
            </div>
            <div className="text-sm opacity-80">'{etymon.gloss}'</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

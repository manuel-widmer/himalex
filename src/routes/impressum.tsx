import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/impressum')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="space-y-4 p-10">
      <h1 className="text-2xl font-bold">Impressum</h1>
      <address className="not-italic">
        Manuel Widmer
        <br />
        <br />
        Beaumontweg 38, <br />
        3007 Bern, <br />
        Switzerland
        <br />
        <br />
        manuel-widmer@bluewin.ch
      </address>
    </main>
  )
}

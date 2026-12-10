import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/privacy')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="space-y-4 p-10">
      <h1 className="text-2xl font-bold">Privacy statement</h1>
      <h2 className="text-xl font-bold">Hosting</h2>
      <p>
        Himalex is currently hosted by Render Services, Inc. To deliver pages
        and operate the service, Render processes technical request data such as
        your IP address and the requested URL. Render retains application logs
        in the service region for seven days on the current workspace plan. The
        service is hosted in Munich, Germany. See{' '}
        <a href="https://render.com/privacy">Render’s Privacy Policy</a>.
      </p>
      <h2 className="text-xl font-bold">Maps</h2>
      <p>
        When you open a page with a map, your browser requests imagery directly
        from Esri’s ArcGIS service. Esri receives your IP address and the
        requested map tiles to deliver that imagery. See{' '}
        <a href="https://www.esri.com/en-us/privacy/privacy-statements/privacy-statement">
          Esri’s Privacy Statement
        </a>
        .
      </p>
    </main>
  )
}

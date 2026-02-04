import { createFileRoute } from '@tanstack/react-router'
import { getCognateSetMembersTree } from '@/db/queries/get-cognate-set-members'

export const Route = createFileRoute(
  '/demo/api/get-cognate-set-members/$cognateSetId',
)({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const id = Number(params.cognateSetId)
        if (!Number.isFinite(id)) {
          return new Response('Invalid cognateSetId', { status: 400 })
        }

        const url = new URL(request.url)
        const rootRaw = url.searchParams.get('rootLanguageId')
        const rootLanguageId =
          rootRaw != null && rootRaw !== '' && Number.isFinite(Number(rootRaw))
            ? Number(rootRaw)
            : undefined

        const result = await getCognateSetMembersTree(id, { rootLanguageId })
        if (!result) {
          return new Response('Cognate set not found', { status: 404 })
        }

        return Response.json(result)
      },
    },
  },
})

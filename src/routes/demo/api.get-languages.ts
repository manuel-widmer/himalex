import { createFileRoute } from '@tanstack/react-router'
import { getLanguages } from '@/db/queries/get-languages'

export const Route = createFileRoute('/demo/api/get-languages')({
  server: {
    handlers: {
      GET: async () => {
        const rows = await getLanguages()
        return Response.json(rows)
      },
    },
  },
})

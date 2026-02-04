import { createFileRoute } from '@tanstack/react-router'
import { getPhwEtyma } from '@/db/queries/get-pwh-etyma'

export const Route = createFileRoute('/demo/api/pwh-etyma')({
  server: {
    handlers: {
      GET: async () => {
        const rows = await getPhwEtyma()
        return Response.json(rows)
      },
    },
  },
})

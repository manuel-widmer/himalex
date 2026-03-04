import { createServerFn } from '@tanstack/react-start'
import { getLanguages } from '@/db/queries/get-languages'

export const getLanguagesFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const languages = await getLanguages()

    return languages
  },
)

export type Language = Awaited<ReturnType<typeof getLanguages>>[number]

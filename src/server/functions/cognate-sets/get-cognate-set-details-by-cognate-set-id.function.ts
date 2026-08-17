// server/functions/get-cognate-set-details.function.ts

import { createServerFn } from '@tanstack/react-start'

import { getCognateSetDetails } from '@/server/services/get-cognate-set-details'

export const getLexicalItemsByCognateSetIdFn = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { cognateSetId: number }) => data)
  .handler(async ({ data }) => {
    return getCognateSetDetails(data.cognateSetId)
  })

export type GetCognateSetDetailsResult = Awaited<
  ReturnType<typeof getLexicalItemsByCognateSetIdFn>
>

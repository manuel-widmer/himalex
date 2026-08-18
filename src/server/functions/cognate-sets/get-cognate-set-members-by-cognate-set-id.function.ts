// server/functions/get-cognate-set-details.function.ts

import { createServerFn } from '@tanstack/react-start'

import { getCognateSetMembers } from '@/server/services/get-cognate-set-members'

export const getCognateSetMembersByCognateSetIdFn = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { cognateSetId: number }) => data)
  .handler(async ({ data }) => {
    return getCognateSetMembers(data.cognateSetId)
  })

export type GetCognateSetDetailsResult = Awaited<
  ReturnType<typeof getCognateSetMembersByCognateSetIdFn>
>

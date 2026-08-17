// src/server/get-all-citations.function.ts

import { createServerFn } from '@tanstack/react-start'

import { getAllCitations } from '@/server/services/bibliography'

export const getCitationsListFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  return getAllCitations()
})

export type Source = Awaited<ReturnType<typeof getCitationsListFn>>[number]

import { createServerFn } from '@tanstack/react-start'

import { getFullCitation } from '@/server/services/bibliography'

export const getFullCitationByBibkeyFn = createServerFn({
  method: 'GET',
})
  .inputValidator((bibkey: string) => bibkey)
  .handler(async ({ data: bibkey }) => {
    return getFullCitation(bibkey)
  })

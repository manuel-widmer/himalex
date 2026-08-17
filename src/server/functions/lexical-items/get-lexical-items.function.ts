import { createServerFn } from '@tanstack/react-start'

import { getFormMeaningPairingsBaseQuery } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-base-query'
import { getCitationIndex } from '@/server/services/bibliography'
import { aggregateFormMeainingPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaining-pairings-to-lexical-items'

export const getLexicalItemsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const formMeainingPairings = await getFormMeaningPairingsBaseQuery()
    const citationIndex = await getCitationIndex()
    const lexicalItems =
      await aggregateFormMeainingPairingsToLexicalItems(formMeainingPairings)

    return lexicalItems
      .map((lexicalItem) => {
        const citation = citationIndex.get(lexicalItem.bibkey)

        return {
          ...lexicalItem,
          citation: citation?.shortCitation ?? lexicalItem.bibkey,
        }
      })
      .sort((a, b) => a.languageId - b.languageId)
  },
)

export type LexicalItem = Awaited<ReturnType<typeof getLexicalItemsFn>>[number]

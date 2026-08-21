import { createServerFn } from '@tanstack/react-start'

import { getFormMeaningPairingsBaseQuery } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-base-query'
import { aggregateFormMeaningPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaning-pairings-to-lexical-items'

export const getLexicalItemsListFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const formMeaningPairings = await getFormMeaningPairingsBaseQuery()

    const lexicalItems =
      await aggregateFormMeaningPairingsToLexicalItems(formMeaningPairings)

    return lexicalItems.sort((a, b) => a.languageId - b.languageId)
  },
)

export type LexicalItem = Awaited<
  ReturnType<typeof getLexicalItemsListFn>
>[number]

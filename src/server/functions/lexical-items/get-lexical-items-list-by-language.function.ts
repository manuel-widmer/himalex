import { createServerFn } from '@tanstack/react-start'

import { getFormMeaningPairingsByCognateSetIdsAndLanguageIds } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-cognate-set-ids-and-language-ids'
import { aggregateFormMeaningPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaning-pairings-to-lexical-items'
import { getCognateSetSummaries } from '@/server/services/get-cognate-set-summaries'

export const getLexicalItemsListByLanguageFn = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { languageId: number }) => data)
  .handler(async ({ data }) => {
    const formMeaningPairings =
      await getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
        languageIds: data.languageId,
      })

    const lexicalItems =
      await aggregateFormMeaningPairingsToLexicalItems(formMeaningPairings)

    const cognateSetIds = lexicalItems.flatMap(
      (lexicalItem) => lexicalItem.cognateSetIds,
    )

    const cognateSetSummaries = await getCognateSetSummaries(cognateSetIds)

    return lexicalItems.map((lexicalItem) => ({
      ...lexicalItem,

      cognateSetSummaries: lexicalItem.cognateSetIds.map(
        (cognateSetId) =>
          cognateSetSummaries.get(cognateSetId) ?? {
            id: cognateSetId,
            pwh: null,
          },
      ),
    }))
  })

export type LexicalItemByLanguage = Awaited<
  ReturnType<typeof getLexicalItemsListByLanguageFn>
>[number]

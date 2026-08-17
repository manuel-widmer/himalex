import { createServerFn } from '@tanstack/react-start'

import { getFormMeainingPairingsByLanguageId } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-language-id'
import { aggregateFormMeainingPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaining-pairings-to-lexical-items'
import { getCitationIndex } from '@/server/services/bibliography'

export const getLexicalItemsByLanguageIdFn = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { languageId: number }) => data)
  .handler(async ({ data }) => {
    const formMeainingPairings = await getFormMeainingPairingsByLanguageId(
      data.languageId,
    )
    const citationIndex = await getCitationIndex()
    const lexicalItems =
      await aggregateFormMeainingPairingsToLexicalItems(formMeainingPairings)

    return lexicalItems.map((lexicalItem) => {
      const citation = citationIndex.get(lexicalItem.bibkey)

      return {
        ...lexicalItem,
        citation: citation?.shortCitation ?? lexicalItem.bibkey,
      }
    })
  })

export type Etymon = Awaited<
  ReturnType<typeof getLexicalItemsByLanguageIdFn>
>[number]

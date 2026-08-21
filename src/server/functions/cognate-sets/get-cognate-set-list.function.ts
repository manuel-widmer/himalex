import { createServerFn } from '@tanstack/react-start'

import { getFormMeaningPairingsByLanguageId } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-language-id'
import { aggregateFormMeaningPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaning-pairings-to-lexical-items'

export const getCognateSetsListFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const PST_LANGUAGE_ID = 1
    const PWH_LANGUAGE_ID = 2

    const formMeaningPairings = (
      await Promise.all([
        getFormMeaningPairingsByLanguageId(PST_LANGUAGE_ID),
        getFormMeaningPairingsByLanguageId(PWH_LANGUAGE_ID),
      ])
    ).flat()

    const lexicalItems =
      await aggregateFormMeaningPairingsToLexicalItems(formMeaningPairings)

    const cognateSetIds = [
      ...new Set(
        lexicalItems.flatMap((lexicalItem) => lexicalItem.cognateSetIds),
      ),
    ]

    return cognateSetIds
      .map((cognateSetId) => {
        const members = lexicalItems.filter((lexicalItem) =>
          lexicalItem.cognateSetIds.includes(cognateSetId),
        )

        const pwh = members.find(
          (lexicalItem) => lexicalItem.languageAbbreviation === 'PWH',
        )

        const pst = members.filter(
          (lexicalItem) => lexicalItem.languageAbbreviation === 'PST',
        )

        return {
          cognateSetId,
          pwh,
          pst,
        }
      })
      .sort((a, b) => a.cognateSetId - b.cognateSetId)
  },
)

export type CognateSetListItem = Awaited<
  ReturnType<typeof getCognateSetsListFn>
>[number]

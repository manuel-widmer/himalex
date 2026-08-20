import { createServerFn } from '@tanstack/react-start'

import { getFormMeainingPairingsByLanguageId } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-language-id'
import { aggregateFormMeainingPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaining-pairings-to-lexical-items'

export const getCognateSetsListFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const PST_LANGUAGE_ID = 1 // Proto-Sino-Tibetan
    const PWH_LANGUAGE_ID = 2 // Proto-West Himalayish

    const pstFormMeaningPairings =
      await getFormMeainingPairingsByLanguageId(PST_LANGUAGE_ID)
    const pwhFormMeaningPairings =
      await getFormMeainingPairingsByLanguageId(PWH_LANGUAGE_ID)

    const formMeaningPairings = [
      ...pstFormMeaningPairings,
      ...pwhFormMeaningPairings,
    ]

    const lexicalItems =
      await aggregateFormMeainingPairingsToLexicalItems(formMeaningPairings)

    const cognateSets = new Map<
      number,
      {
        cognateSetId: number
        pwhForms: Array<string>
        pwhMeanings: Array<string>
        pstForms: Array<string>
        pstMeanings: Array<string>
      }
    >()

    for (const lexicalItem of lexicalItems) {
      for (const cognateSetId of lexicalItem.cognateSetIds) {
        const cognateSet = cognateSets.get(cognateSetId) ?? {
          cognateSetId,
          pwhForms: [],
          pwhMeanings: [],
          pstForms: [],
          pstMeanings: [],
        }

        if (lexicalItem.languageAbbreviation === 'PWH') {
          cognateSet.pwhForms.push(...lexicalItem.forms)
          cognateSet.pwhMeanings.push(lexicalItem.gloss)
        }

        if (lexicalItem.languageAbbreviation === 'PST') {
          cognateSet.pstForms.push(...lexicalItem.forms)
          cognateSet.pstMeanings.push(lexicalItem.gloss)
        }

        cognateSets.set(cognateSetId, cognateSet)
      }
    }

    return Array.from(cognateSets.values()).sort(
      (a, b) => a.cognateSetId - b.cognateSetId,
    )
  },
)

export type CognateSetListItem = Awaited<
  ReturnType<typeof getCognateSetsListFn>
>[number]

import { aggregateFormMeaningPairingsToLexicalItems } from '../mappers/aggregate-form-meaning-pairings-to-lexical-items'
import { getFormMeaningPairingsByCognateSetIdsAndLanguageIds } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-cognate-set-ids-and-language-ids'
import { getParentLanguageIdWithDescendantLanguageIds } from '@/db/queries/languages/get-descandant-language-ids-by-language-id'

const PST_LANGUAGE_ID = 1 // Proto-Sino-Tibetan
const PWH_LANGUAGE_ID = 2 // Proto-West Himalayish
const PWWH_LANGUAGE_ID = 3 // Proto-Western West Himalayish
const PEWH_LANGUAGE_ID = 4 // Proto-Eastern West Himalayish

export async function getCognateSetMembers(cognateSetId: number) {
  const [wwhLanguageIds, ewhLanguageIds] = await Promise.all([
    getParentLanguageIdWithDescendantLanguageIds(PWWH_LANGUAGE_ID),
    getParentLanguageIdWithDescendantLanguageIds(PEWH_LANGUAGE_ID),
  ])

  const [pwhRows, westernRows, easternRows] = await Promise.all([
    getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
      cognateSetIds: cognateSetId,
      languageIds: PWH_LANGUAGE_ID,
    }),

    getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
      cognateSetIds: cognateSetId,
      languageIds: wwhLanguageIds,
    }),

    getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
      cognateSetIds: cognateSetId,
      languageIds: ewhLanguageIds,
    }),
  ])

  const [pwh, western, eastern] = await Promise.all([
    aggregateFormMeaningPairingsToLexicalItems(pwhRows),
    aggregateFormMeaningPairingsToLexicalItems(westernRows),
    aggregateFormMeaningPairingsToLexicalItems(easternRows),
  ])

  const pwhLexicalItem = pwh[0]

  const pstRows = await getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
    cognateSetIds: pwhLexicalItem.cognateSetIds,
    languageIds: PST_LANGUAGE_ID,
  })

  const pst = await aggregateFormMeaningPairingsToLexicalItems(pstRows)

  return {
    pwh,
    pst,
    western: {
      reconstruction:
        western.find((item) => item.languageAbbreviation === 'PWWH') ?? null,
      reflexes: western.filter((item) => item.languageAbbreviation !== 'PWWH'),
    },
    eastern: {
      reconstruction:
        eastern.find((item) => item.languageAbbreviation === 'PEWH') ?? null,
      reflexes: eastern.filter((item) => item.languageAbbreviation !== 'PEWH'),
    },
  }
}
export type CognateSetDetails = Awaited<ReturnType<typeof getCognateSetMembers>>

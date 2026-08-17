import { getFormMeainingPairingsByCognateSetIdAndAncestry } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-cognate-set-id-and-ancestry'
import { getCognateSetIdsByLexicalItemId } from '@/db/queries/cognate-sets/get-cognate-set-ids-by-lexical-item-id'
import { getPstFormMeainingPairingsByCognateSetIds } from '@/db/queries/form-meaning-pairings/get-pst-form-meaning-pairings-by-cognate-set-id'
import { getPwhFormMeaningPairingsByCognateSetId } from '@/db/queries/form-meaning-pairings/get-pwh-form-meaning-pairings-by-cognate-set-id'

import { aggregateFormMeainingPairingsToLexicalItems } from '../mappers/aggregate-form-meaining-pairings-to-lexical-items'

const PWWH_LANGUAGE_ID = 3 // Proto-Western West Himalayish
const PEWH_LANGUAGE_ID = 4 // Proto-Eastern West Himalayish

export async function getCognateSetDetails(cognateSetId: number) {
  const [pwhRows, westernRows, easternRows] = await Promise.all([
    getPwhFormMeaningPairingsByCognateSetId(cognateSetId),

    getFormMeainingPairingsByCognateSetIdAndAncestry(
      cognateSetId,
      PWWH_LANGUAGE_ID,
    ),

    getFormMeainingPairingsByCognateSetIdAndAncestry(
      cognateSetId,
      PEWH_LANGUAGE_ID,
    ),
  ])

  const [pwh, western, eastern] = await Promise.all([
    aggregateFormMeainingPairingsToLexicalItems(pwhRows),
    aggregateFormMeainingPairingsToLexicalItems(westernRows),
    aggregateFormMeainingPairingsToLexicalItems(easternRows),
  ])

  let pst
  if (pwh) {
    const cognateSetRows = await getCognateSetIdsByLexicalItemId(pwh[0].id)
    const cognateSetIds = cognateSetRows.map((row) => row.cognateSetId)
    const pstRows =
      await getPstFormMeainingPairingsByCognateSetIds(cognateSetIds)
    pst = await aggregateFormMeainingPairingsToLexicalItems(pstRows)
  }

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

export type CognateSetDetails = Awaited<ReturnType<typeof getCognateSetDetails>>

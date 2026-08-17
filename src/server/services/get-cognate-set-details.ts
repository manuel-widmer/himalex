import { getCognateSetMembersByCognateSetIdAndAncestry } from '@/db/queries/get-cognate-set-members-by-cognate-set-id-and-ancestry'
import { getCognateSetIdsByLexicalItemId } from '@/db/queries/get-cognate-set-ids-by-lexical-item-id'
import { getPstLexicalItemsByCognateSetIds } from '@/db/queries/get-pst-lexical-items-by-cognate-set-id'
import { getPwhAndPstByCognateSetId } from '@/db/queries/get-pwh-and-pst-lexical-items-by-cognate-set-id'

import { rowsToEtyma } from './rows-to-etyma'

const PWWH_LANGUAGE_ID = 3
const PEWH_LANGUAGE_ID = 4

export async function getCognateSetDetails(cognateSetId: number) {
  const [pwhPstRows, westernRows, easternRows] = await Promise.all([
    getPwhAndPstByCognateSetId(cognateSetId),

    getCognateSetMembersByCognateSetIdAndAncestry(
      cognateSetId,
      PWWH_LANGUAGE_ID,
    ),

    getCognateSetMembersByCognateSetIdAndAncestry(
      cognateSetId,
      PEWH_LANGUAGE_ID,
    ),
  ])

  const [pwhPst, western, eastern] = await Promise.all([
    rowsToEtyma(pwhPstRows),
    rowsToEtyma(westernRows),
    rowsToEtyma(easternRows),
  ])

  const pwh = pwhPst.find((item) => item.languageAbbreviation === 'PWH') ?? null

  let pst: Awaited<ReturnType<typeof rowsToEtyma>> = []

  if (pwh) {
    const cognateSetRows = await getCognateSetIdsByLexicalItemId(pwh.id)
    const cognateSetIds = cognateSetRows.map((row) => row.cognateSetId)
    const pstRows = await getPstLexicalItemsByCognateSetIds(cognateSetIds)
    pst = await rowsToEtyma(pstRows)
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

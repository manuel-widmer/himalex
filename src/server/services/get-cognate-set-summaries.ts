import { getFormMeaningPairingsByCognateSetIdsAndLanguageIds } from '@/db/queries/form-meaning-pairings/get-form-meaning-pairings-by-cognate-set-ids-and-language-ids'
import { aggregateFormMeaningPairingsToLexicalItems } from '@/server/mappers/aggregate-form-meaning-pairings-to-lexical-items'

const PWH_LANGUAGE_ID = 2

export type CognateSetSummary = {
  id: number
  pwh: {
    forms: Array<string>
    gloss: string
  } | null
}

export async function getCognateSetSummaries(
  cognateSetIds: Array<number>,
): Promise<Map<number, CognateSetSummary>> {
  const uniqueCognateSetIds = [...new Set(cognateSetIds)]

  if (uniqueCognateSetIds.length === 0) {
    return new Map()
  }

  const pwhRows = await getFormMeaningPairingsByCognateSetIdsAndLanguageIds({
    cognateSetIds: uniqueCognateSetIds,
    languageIds: PWH_LANGUAGE_ID,
  })

  const pwhLexicalItems =
    await aggregateFormMeaningPairingsToLexicalItems(pwhRows)

  const summaries = new Map<number, CognateSetSummary>(
    uniqueCognateSetIds.map((id) => [
      id,
      {
        id,
        pwh: null,
      },
    ]),
  )

  for (const lexicalItem of pwhLexicalItems) {
    for (const cognateSetId of lexicalItem.cognateSetIds) {
      if (!summaries.has(cognateSetId)) {
        continue
      }

      summaries.set(cognateSetId, {
        id: cognateSetId,
        pwh: {
          forms: lexicalItem.forms,
          gloss: lexicalItem.gloss,
        },
      })
    }
  }

  return summaries
}

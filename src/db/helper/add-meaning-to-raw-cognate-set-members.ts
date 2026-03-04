import { getMeaningGlossesByLexicalItemIds } from '../queries/get-meaning-glosses-by-lexical-item-id'
import type { RawCognateSetMember } from '../queries/get-raw-cognate-set-members-by-cognate-set-id'

export type CognateSetMemberWithMeaning = RawCognateSetMember & {
  meaningGlosses: string[]
}

export async function addMeaningToRawCognateSetMembers(
  rawMembers: RawCognateSetMember[],
): Promise<CognateSetMemberWithMeaning[]> {
  if (rawMembers.length === 0) return []

  const lexicalItemIds = Array.from(
    new Set(rawMembers.map((m) => m.lexicalItemId)),
  )

  const meaningByLexicalItemId =
    await getMeaningGlossesByLexicalItemIds(lexicalItemIds)

  return rawMembers.map((member) => ({
    ...member,
    meaningGlosses: meaningByLexicalItemId.get(member.lexicalItemId) ?? [],
  }))
}

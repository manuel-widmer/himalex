import { latexToPlainText } from './latex-to-plain-text'

type Citation = {
  bibkey: string
  inlineCitation: string
  shortCitation: string
}

type CitationStyle = 'narrative' | 'parenthetical'

export type NotePart =
  | { type: 'text'; value: string }
  | { type: 'citation'; citation: Citation; style: CitationStyle }

const citationCommand =
  /\\(cite(?:alp|author|p|t)?)\*?(?:\[[^\]]*\])*\{([^{}]*)\}/gi
const tokenPattern = /CITATIONTOKEN(\d+)END/g

export function latexNoteToParts(
  value: string,
  citations: ReadonlyArray<Citation>,
): Array<NotePart> {
  const citationByKey = new Map(
    citations.map((citation) => [citation.bibkey.toLowerCase(), citation]),
  )
  const matchedCitations: Array<{
    citation: Citation
    style: CitationStyle
  }> = []

  const makeToken = (citation: Citation, style: CitationStyle) => {
    const index = matchedCitations.push({ citation, style }) - 1
    return `CITATIONTOKEN${index}END`
  }

  let tokenizedValue = value.replace(
    citationCommand,
    (_match, command: string, keys: string) => {
      const normalizedCommand = command.toLowerCase()
      const style: CitationStyle =
        normalizedCommand === 'citet' || normalizedCommand === 'citeauthor'
          ? 'narrative'
          : 'parenthetical'
      const renderedCitations = keys
        .split(',')
        .map((key) => citationByKey.get(key.trim().toLowerCase()))
        .filter((citation): citation is Citation => citation !== undefined)
        .map((citation) => makeToken(citation, style))
        .join('; ')

      if (style === 'parenthetical' && normalizedCommand !== 'citealp') {
        return renderedCitations ? `(${renderedCitations})` : ''
      }

      return renderedCitations
    },
  )

  const keys = [...citationByKey.values()]
    .map((citation) => citation.bibkey)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegularExpression)

  if (keys.length > 0) {
    const keyPattern = keys.join('|')
    const flattenedCitation = new RegExp(
      `\\(\\s*(${keyPattern})\\s*\\)|(?<![\\p{L}\\p{N}_-])(${keyPattern})(?![\\p{L}\\p{N}_-])`,
      'giu',
    )

    tokenizedValue = tokenizedValue.replace(
      flattenedCitation,
      (_match, parenthesizedKey: string, bareKey: string) => {
        const citation = citationByKey.get(
          (parenthesizedKey || bareKey).toLowerCase(),
        )
        if (!citation) return ''

        return parenthesizedKey
          ? `(${makeToken(citation, 'parenthetical')})`
          : makeToken(citation, 'narrative')
      },
    )
  }

  return latexToPlainText(tokenizedValue)
    .split(tokenPattern)
    .flatMap<NotePart>((part, index) => {
      if (index % 2 === 0) {
        return part ? [{ type: 'text', value: part }] : []
      }

      return [{ type: 'citation', ...matchedCitations[Number(part)] }]
    })
}

function escapeRegularExpression(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

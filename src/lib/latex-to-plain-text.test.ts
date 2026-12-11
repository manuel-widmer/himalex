import { describe, expect, it } from 'vitest'

import { latexToPlainText } from './latex-to-plain-text'

describe('latexToPlainText', () => {
  it('decodes German umlauts in grouped, braced, and bare LaTeX accents', () => {
    expect(
      latexToPlainText(
        String.raw`J{\"a}schke, Sch\"{o}n, M\"uller, {\"A}{\"O}{\"U}`,
      ),
    ).toBe('Jäschke, Schön, Müller, ÄÖÜ')
  })

  it('unwraps formatting commands and removes references', () => {
    expect(
      latexToPlainText(
        String.raw`See \textbf{this \emph{important} form}~\citep[12]{author2024} and entry~\ref{PWH*gut}.`,
      ),
    ).toBe('See this important form and entry.')
  })

  it('cleans command names left behind by the import', () => {
    expect(
      latexToPlainText(
        'textbfNotes: Proto-Tamangic emphtextsuperscriptBkʰwal. See entry~refPWH*gut. footnoteFurther details.',
      ),
    ).toBe('Notes: Proto-Tamangic Bkʰwal. See entry PWH*gut. Further details.')
  })

  it('converts escaped special characters and line breaks', () => {
    expect(latexToPlainText(String.raw`A \& B\\next \%`)).toBe('A & B next %')
  })
})

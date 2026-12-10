import { describe, expect, it } from 'vitest'

import { latexNoteToParts } from './latex-note-parts'

const citations = [
  {
    bibkey: 'widmer2021reconstructing',
    inlineCitation: 'Widmer (2021)',
    shortCitation: 'Widmer 2021',
  },
  {
    bibkey: 'hill2019historical',
    inlineCitation: 'Hill (2019)',
    shortCitation: 'Hill 2019',
  },
]

describe('latexNoteToParts', () => {
  it('turns LaTeX citations into citation parts', () => {
    expect(
      latexNoteToParts(
        String.raw`Compare \textit{this} \citep[12]{hill2019historical}.`,
        citations,
      ),
    ).toEqual([
      { type: 'text', value: 'Compare this (' },
      { type: 'citation', citation: citations[1], style: 'parenthetical' },
      { type: 'text', value: ').' },
    ])
  })

  it('recognizes flattened citation keys and removes redundant parentheses', () => {
    expect(
      latexNoteToParts(
        'Following widmer2021reconstructing and (hill2019historical).',
        citations,
      ),
    ).toEqual([
      { type: 'text', value: 'Following ' },
      { type: 'citation', citation: citations[0], style: 'narrative' },
      { type: 'text', value: ' and (' },
      { type: 'citation', citation: citations[1], style: 'parenthetical' },
      { type: 'text', value: ').' },
    ])
  })

  it('renders textual citations in narrative form', () => {
    expect(
      latexNoteToParts(
        String.raw`\citet{widmer2021reconstructing} demonstrates this.`,
        citations,
      ),
    ).toEqual([
      { type: 'citation', citation: citations[0], style: 'narrative' },
      { type: 'text', value: ' demonstrates this.' },
    ])
  })
})

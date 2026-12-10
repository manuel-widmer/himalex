import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

type ParsedBibEntry = {
  citationKey: string
  entryType: string
  entryTags: Record<string, string | undefined>
}

type BibtexParser = {
  toJSON: (input: string) => Array<ParsedBibEntry>
}

const require = createRequire(import.meta.url)

// This dependency is CommonJS-only, so it must be loaded through Node's interop API.
// eslint-disable-next-line import/no-commonjs
const bibtexParser = require('@orcid/bibtex-parse-js') as BibtexParser

type Person = {
  family?: string
  given?: string
  literal?: string
}

type BibEntry = {
  id: string
  type: string
  author?: Array<Person>
  editor?: Array<Person>
  year?: string
  title?: string
  containerTitle?: string
  volume?: string
  publisherPlace?: string
  publisher?: string
  pages?: string
}

export type FormattedCitation = {
  bibkey: string
  shortCitation: string
  inlineCitation: string
  fullCitation: string
}

const bibliographyPath = new URL(
  '../../data/bibliography/wh.bib',
  import.meta.url,
)

let citationIndexPromise:
  Promise<ReadonlyMap<string, FormattedCitation>> | undefined

function getTag(
  tags: Record<string, string | undefined>,
  name: string,
): string | undefined {
  /*
   * The parser normally returns uppercase keys, but this makes the code
   * tolerant of either uppercase or lowercase field names.
   */
  return tags[name.toUpperCase()] ?? tags[name.toLowerCase()]
}

function splitPeople(value: string | undefined): Array<Person> | undefined {
  if (!value) {
    return undefined
  }

  return value
    .split(/\s+and\s+/i)
    .map((name) => name.trim())
    .filter(Boolean)
    .map(parsePerson)
}

function parsePerson(name: string): Person {
  /*
   * Corporate or literal authors are often wrapped in an additional pair
   * of braces in BibTeX.
   */
  if (name.startsWith('{') && name.endsWith('}')) {
    return {
      literal: removeOuterBraces(name),
    }
  }

  /*
   * BibTeX supports:
   *
   * Widmer, Manuel
   * Manuel Widmer
   */
  if (name.includes(',')) {
    const [family, ...givenParts] = name.split(',')

    return {
      family: cleanBibtexValue(family),
      given: cleanBibtexValue(givenParts.join(',')),
    }
  }

  const parts = name.split(/\s+/).filter(Boolean)

  if (parts.length === 1) {
    return {
      family: cleanBibtexValue(parts[0]),
    }
  }

  return {
    given: cleanBibtexValue(parts.slice(0, -1).join(' ')),
    family: cleanBibtexValue(parts.at(-1) ?? ''),
  }
}

function removeOuterBraces(value: string): string {
  let result = value.trim()

  while (
    result.startsWith('{') &&
    result.endsWith('}') &&
    hasSingleOuterBracePair(result)
  ) {
    result = result.slice(1, -1).trim()
  }

  return result
}

function hasSingleOuterBracePair(value: string): boolean {
  let depth = 0

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index]

    if (character === '{') {
      depth += 1
    }

    if (character === '}') {
      depth -= 1
    }

    /*
     * The first opening brace closes before the end, so it is not one
     * enclosing pair.
     */
    if (depth === 0 && index < value.length - 1) {
      return false
    }
  }

  return depth === 0
}

function cleanBibtexValue(value: string | undefined): string | undefined {
  if (!value) {
    return undefined
  }

  return removeOuterBraces(value)
    .replace(/[{}]/g, '')
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/\s+/g, ' ')
    .trim()
}

function convertEntry(entry: ParsedBibEntry): BibEntry {
  const tags = entry.entryTags

  return {
    id: entry.citationKey,
    type: entry.entryType.toLowerCase(),
    author: splitPeople(getTag(tags, 'author')),
    editor: splitPeople(getTag(tags, 'editor')),
    year: cleanBibtexValue(getTag(tags, 'year')),
    title: cleanBibtexValue(getTag(tags, 'title')),
    containerTitle: cleanBibtexValue(
      getTag(tags, 'booktitle') ?? getTag(tags, 'journal'),
    ),
    volume: cleanBibtexValue(getTag(tags, 'volume')),
    publisherPlace: cleanBibtexValue(
      getTag(tags, 'address') ?? getTag(tags, 'location'),
    ),
    publisher: cleanBibtexValue(getTag(tags, 'publisher')),
    pages: cleanBibtexValue(getTag(tags, 'pages')),
  }
}

function formatFirstPerson(person: Person): string {
  if (person.literal) {
    return person.literal
  }

  return [person.family, person.given].filter(Boolean).join(', ')
}

function formatAdditionalPerson(person: Person): string {
  if (person.literal) {
    return person.literal
  }

  return [person.given, person.family].filter(Boolean).join(' ')
}

function formatPeople(
  people: Array<Person> | undefined,
  style: 'author' | 'editor',
): string {
  if (!people?.length) {
    return ''
  }

  const [first, ...others] = people

  const formatted = [
    style === 'author'
      ? formatFirstPerson(first)
      : formatAdditionalPerson(first),
    ...others.map(formatAdditionalPerson),
  ].filter(Boolean)

  if (formatted.length === 1) {
    return formatted[0]
  }

  if (formatted.length === 2) {
    return `${formatted[0]} and ${formatted[1]}`
  }

  return `${formatted.slice(0, -1).join(', ')}, and ${formatted.at(-1)}`
}

function getShortPersonName(person: Person): string {
  return person.family ?? person.literal ?? 'Anonymous'
}

function formatShortAuthors(authors: Array<Person> | undefined): string {
  if (!authors?.length) {
    return 'Anonymous'
  }

  if (authors.length === 1) {
    return getShortPersonName(authors[0])
  }

  if (authors.length === 2) {
    return `${getShortPersonName(authors[0])} & ${getShortPersonName(
      authors[1],
    )}`
  }

  return `${getShortPersonName(authors[0])} et al.`
}

function formatShortEntry(entry: BibEntry): string {
  return `${formatShortAuthors(entry.author)} ${entry.year ?? 'n.d.'}`
}

function normalizePages(pages: string | undefined): string | undefined {
  return pages?.replace(/-{1,2}/g, '–')
}

function formatBook(entry: BibEntry): string {
  const authors = formatPeople(entry.author, 'author')

  const publication = [entry.publisherPlace, entry.publisher]
    .filter(Boolean)
    .join(': ')

  return [
    authors ? `${authors}.` : undefined,
    `${entry.year ?? 'n.d.'}.`,
    entry.title ? `${entry.title}.` : undefined,
    publication ? `${publication}.` : undefined,
  ]
    .filter(Boolean)
    .join(' ')
}

function formatChapter(entry: BibEntry): string {
  const authors = formatPeople(entry.author, 'author')
  const editors = formatPeople(entry.editor, 'editor')
  const pages = normalizePages(entry.pages)

  const editorText = editors
    ? `${editors} (${entry.editor?.length === 1 ? 'ed.' : 'eds.'}),`
    : undefined

  const publication = [entry.publisherPlace, entry.publisher]
    .filter(Boolean)
    .join(': ')

  return [
    authors ? `${authors}.` : undefined,
    `${entry.year ?? 'n.d.'}.`,
    entry.title ? `${entry.title}.` : undefined,
    'In',
    editorText,
    entry.containerTitle ? `${entry.containerTitle}.` : undefined,
    publication ? `${publication},` : undefined,
    pages ? `${pages}.` : undefined,
  ]
    .filter(Boolean)
    .join(' ')
}

function formatArticle(entry: BibEntry): string {
  const authors = formatPeople(entry.author, 'author')
  const pages = normalizePages(entry.pages)

  const volumeAndPages = [entry.volume, pages ? `: ${pages}` : undefined]
    .filter(Boolean)
    .join('')

  return [
    authors ? `${authors}.` : undefined,
    `${entry.year ?? 'n.d.'}.`,
    entry.title ? `${entry.title}.` : undefined,
    entry.containerTitle,
    volumeAndPages ? `${volumeAndPages}.` : undefined,
  ]
    .filter(Boolean)
    .join(' ')
}

function formatFullEntry(entry: BibEntry): string {
  switch (entry.type) {
    case 'book':
    case 'phdthesis':
    case 'mastersthesis':
      return formatBook(entry)

    case 'article':
      return formatArticle(entry)

    case 'chapter':
    case 'inbook':
    case 'incollection':
    case 'inproceedings':
      return formatChapter(entry)

    default:
      /*
       * Do not break the entire etyma page because one bibliography type
       * has not received a specialized formatter.
       */
      return formatBook(entry)
  }
}

async function createCitationIndex(): Promise<
  ReadonlyMap<string, FormattedCitation>
> {
  const bibtex = await readFile(bibliographyPath, 'utf8')
  const parsedEntries = bibtexParser.toJSON(bibtex)
  const entries = parsedEntries.map(convertEntry)

  return new Map(
    entries.map((entry) => [
      entry.id,
      {
        bibkey: entry.id,
        shortCitation: formatShortEntry(entry),
        inlineCitation: `${formatShortAuthors(entry.author)} (${entry.year ?? 'n.d.'})`,
        fullCitation: formatFullEntry(entry),
      },
    ]),
  )
}

export function getCitationIndex(): Promise<
  ReadonlyMap<string, FormattedCitation>
> {
  citationIndexPromise ??= createCitationIndex()

  return citationIndexPromise
}

export async function getCitation(
  bibkey: string,
): Promise<FormattedCitation | undefined> {
  const citationIndex = await getCitationIndex()

  /*
   * The parser documentation shows keys normalized to uppercase in its
   * output, so support both the original and uppercase form.
   */
  return citationIndex.get(bibkey) ?? citationIndex.get(bibkey.toUpperCase())
}

export async function getAllCitations(): Promise<Array<FormattedCitation>> {
  const citationIndex = await getCitationIndex()

  return Array.from(citationIndex.values()).sort((a, b) =>
    a.fullCitation.localeCompare(b.fullCitation, 'en', {
      sensitivity: 'base',
    }),
  )
}

export async function getFullCitation(
  bibkey: string,
): Promise<string | undefined> {
  const citation = await getCitation(bibkey)

  return citation?.fullCitation
}

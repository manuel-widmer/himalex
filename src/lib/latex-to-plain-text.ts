const commandsWhoseContentsAreReferences = new Set([
  'autoref',
  'cite',
  'citealp',
  'citeauthor',
  'citep',
  'citet',
  'label',
  'pageref',
  'ref',
])

const latexCharacters: Record<string, string> = {
  '&': '&',
  '%': '%',
  $: '$',
  '#': '#',
  _: '_',
  '{': '{',
  '}': '}',
  '~': '~',
  '\\': '\n',
}

export function decodeLatexUmlauts(value: string): string {
  return value.replace(
    /\{\\"\s*([aouAOU])\}|\\"\s*(?:\{([aouAOU])\}|([aouAOU]))/g,
    (_, grouped, braced, bare) =>
      ((grouped ?? braced ?? bare) + '\u0308').normalize('NFC'),
  )
}

/** Convert the small LaTeX fragments found in imported notes to readable text. */
export function latexToPlainText(value: string): string {
  let result = removeLatexCommands(
    decodeLatexUmlauts(value).replace(/(^|[^\\])%.*$/gm, '$1'),
  )

  // Some import sources have already discarded every slash and brace. Clean up
  // the command names that can still be identified without changing their text.
  let previousResult: string
  do {
    previousResult = result
    result = result.replace(
      /\b(?:textbf|textit|textnormal|textrm|textsf|texttt|emph|underline|textsuperscript|textsubscript)(?=\p{L}|\d)/gu,
      '',
    )
  } while (result !== previousResult)

  result = result
    .replace(/\b(?:footnote|label|pageref|autoref|ref)(?=\p{Lu}|\d)/gu, '')
    .replace(/~/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s+/g, ' ')

  return result.trim()
}

function removeLatexCommands(value: string): string {
  let result = ''

  for (let index = 0; index < value.length;) {
    if (value[index] !== '\\') {
      result += value[index]
      index += 1
      continue
    }

    const nextCharacter = value[index + 1]
    if (!nextCharacter) break

    if (Object.hasOwn(latexCharacters, nextCharacter)) {
      result += latexCharacters[nextCharacter]
      index += 2
      continue
    }

    const commandMatch = value.slice(index + 1).match(/^([A-Za-z]+)\*?/)
    if (!commandMatch) {
      // Accent commands such as \"{o}: discard the accent and retain its text.
      index += 2
      continue
    }

    const command = commandMatch[1]
    index += commandMatch[0].length + 1

    while (value[index] === '[') {
      const option = readBalanced(value, index, '[', ']')
      if (!option) break
      index = option.end
    }

    if (value[index] !== '{') continue

    const argument = readBalanced(value, index, '{', '}')
    if (!argument) continue

    if (!commandsWhoseContentsAreReferences.has(command)) {
      result += removeLatexCommands(argument.contents)
    }
    index = argument.end
  }

  return result.replace(/[{}]/g, '')
}

function readBalanced(
  value: string,
  start: number,
  openingCharacter: string,
  closingCharacter: string,
) {
  let depth = 0

  for (let index = start; index < value.length; index += 1) {
    if (value[index] === openingCharacter) depth += 1
    if (value[index] !== closingCharacter) continue

    depth -= 1
    if (depth === 0) {
      return {
        contents: value.slice(start + 1, index),
        end: index + 1,
      }
    }
  }
}

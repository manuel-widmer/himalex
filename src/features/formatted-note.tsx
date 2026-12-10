import type { Source } from '@/server/functions/citations/get-citations-list.function'
import { Link } from '@/components/ui/link'
import { latexNoteToParts } from '@/lib/latex-note-parts'

type FormattedNoteProps = {
  children: string
  citations: Array<Source>
}

export function FormattedNote({ children, citations }: FormattedNoteProps) {
  return latexNoteToParts(children, citations).map((part, index) =>
    part.type === 'text' ? (
      part.value
    ) : (
      <Link
        key={`${part.citation.bibkey}-${index}`}
        to="/sources/$sourceId"
        params={{ sourceId: part.citation.bibkey }}
        className="font-medium text-primary hover:underline"
      >
        {part.style === 'narrative'
          ? part.citation.inlineCitation
          : part.citation.shortCitation}
      </Link>
    ),
  )
}

import * as React from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { getLexicalItemsFn } from '@/server/functions/get-lexical-items.function'

type Row = {
  id: number
  forms: string[]
  meanings: string[]
  languageName: string
  languageAbbr: string
  cognateSetIds: number[] | null

  lemma: string
  partOfSpeech: 'adjective' | 'noun' | 'verb' | null
  sourceBibkey: string
  notes: string | null
}

export const Route = createFileRoute('/etyma/')({
  loader: async () => {
    const result = await getLexicalItemsFn()
    if (!result) throw new Error('No data found')
    return result as Row[]
  },
  component: RouteComponent,
})

function joinAlts(forms: string[] | null | undefined, sep: string) {
  const xs = (forms ?? []).filter((x) => x && x.trim())
  return xs.length ? xs.join(sep) : '—'
}

function joinMeanings(ms: (string | null)[] | null | undefined) {
  const xs = (ms ?? []).filter((m): m is string => Boolean(m && m.trim()))
  return xs.length ? Array.from(new Set(xs)).join('; ') : '—'
}

function CardShell({
  children,
  className = '',
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={[
        'block rounded-lg border p-3 bg-white/5 transition',
        'hover:bg-white/10 hover:shadow-md hover:-translate-y-0.5',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </div>
  )
}

function CognateSetChoiceDialog({
  open,
  onClose,
  lexicalItem,
}: {
  open: boolean
  onClose: () => void
  lexicalItem: Row | null
}) {
  const navigate = useNavigate()

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open || !lexicalItem) return null

  const ids = (lexicalItem.cognateSetIds ?? []).filter((x): x is number =>
    Number.isFinite(x),
  )

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-xl rounded-xl border border-white/10 bg-neutral-950/90 shadow-xl">
          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">
                  This etymon belongs to two cognate sets. Which one would you
                  like to inspect?
                </div>

                <div className="text-sm opacity-70 mt-2">
                  <span className="font-semibold">
                    {lexicalItem.languageName} ({lexicalItem.languageAbbr})
                  </span>
                  <span className="opacity-60"> · </span>
                  <span className="font-mono italic">
                    {joinAlts(
                      lexicalItem.forms,
                      lexicalItem.languageAbbr === 'PST' ? ' ⪤ ' : ' ~ ',
                    )}
                  </span>
                  <span className="opacity-60"> · </span>
                  <span>‘{joinMeanings(lexicalItem.meanings)}’</span>
                </div>
              </div>

              <button
                className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-sm hover:bg-white/10"
                onClick={onClose}
              >
                Close
              </button>
            </div>

            <div className="space-y-2">
              {ids.map((cognateSetId) => (
                <button
                  key={cognateSetId}
                  type="button"
                  className="w-full text-left"
                  onClick={() => {
                    onClose()
                    navigate({
                      to: '/cognate-sets/$cognateSetId',
                      params: { cognateSetId: String(cognateSetId) },
                    })
                  }}
                >
                  <CardShell>
                    <div className="text-sm uppercase tracking-wide opacity-60 mb-2">
                      Cognate Set #{cognateSetId}
                    </div>
                    <div className="text-sm opacity-80">
                      Open cognate set #{cognateSetId}
                    </div>
                  </CardShell>
                </button>
              ))}
            </div>

            <div className="text-xs opacity-60">
              Tip: press <span className="font-mono">Esc</span> to close.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function RouteComponent() {
  const data = Route.useLoaderData() as Row[]

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [activeItem, setActiveItem] = React.useState<Row | null>(null)

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Lexical Items</h1>

      {data.length === 0 ? (
        <div className="rounded-lg border p-3 bg-white/5">
          No lexical items found.
        </div>
      ) : (
        <ul className="space-y-2">
          {data.map((li) => {
            const ids = (li.cognateSetIds ?? []).filter((x): x is number =>
              Number.isFinite(x),
            )

            const formStr = joinAlts(
              li.forms,
              li.languageAbbr === 'PST' ? ' ⪤ ' : ' ~ ',
            )
            const meaningStr = joinMeanings(li.meanings)

            const content = (
              <>
                <div className="flex items-baseline justify-between gap-4">
                  <div className="font-mono text-lg italic">{formStr}</div>
                  <div className="text-xs opacity-70 whitespace-nowrap">
                    {li.languageName} ({li.languageAbbr})
                  </div>
                </div>

                <div className="text-sm opacity-80">‘{meaningStr}’</div>

                <div className="mt-2 text-xs opacity-60 flex gap-3 flex-wrap">
                  <span>POS: {li.partOfSpeech ?? '∅'}</span>
                  <span>Source: {li.sourceBibkey ?? '—'}</span>
                  {ids.length === 1 ? (
                    <span className="opacity-60">Cognate set #{ids[0]}</span>
                  ) : ids.length >= 2 ? (
                    <span className="opacity-60">
                      {ids.length} cognate sets
                    </span>
                  ) : (
                    <span className="opacity-60">No cognate set</span>
                  )}
                </div>
              </>
            )

            // 1 cognate set → direct link
            if (ids.length === 1) {
              return (
                <li key={li.id}>
                  <Link
                    to="/cognate-sets/$cognateSetId"
                    params={{ cognateSetId: String(ids[0]) }}
                    className="block"
                  >
                    <CardShell>{content}</CardShell>
                  </Link>
                </li>
              )
            }

            // 2+ cognate sets → dialog
            if (ids.length >= 2) {
              return (
                <li key={li.id}>
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => {
                      setActiveItem(li)
                      setDialogOpen(true)
                    }}
                  >
                    <CardShell>{content}</CardShell>
                  </button>
                </li>
              )
            }

            // 0 cognate sets → non-clickable card
            return (
              <li key={li.id}>
                <CardShell className="opacity-70">{content}</CardShell>
              </li>
            )
          })}
        </ul>
      )}

      <CognateSetChoiceDialog
        open={dialogOpen}
        lexicalItem={activeItem}
        onClose={() => {
          setDialogOpen(false)
          setActiveItem(null)
        }}
      />
    </div>
  )
}

export default RouteComponent

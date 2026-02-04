import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/demo/cognate-set-members/$cognateSetId')(
  {
    component: CognateSetMembersRoute,
  },
)

type LanguageInfo = {
  id: number
  abbreviation: string
  name: string
  level: 'family' | 'meso' | 'language' | 'dialect'
  parentId: number | null
}

type Member = {
  id: number
  lexicalItemId: number
  lemma: string
  meaningGlosses: string[] // ✅ added

  membershipStatus: 'accepted' | 'speculative' | 'tentative'
  memberNotes: string | null

  languageId: number
  languageAbbreviation: string
  languageName: string
  languageLevel: LanguageInfo['level']
  languageParentId: number | null

  sourceId: number | null
  sourceBibkey: string | null
}

type TreeNode = {
  language: LanguageInfo
  members: Member[]
  children: TreeNode[]
}

type CognateSetPayload = {
  cognateSet: {
    id: number
    himalexId: string | null
    stedtId: string | null
    notes: string | null
    createdAt: string | Date
    updatedAt: string | Date
  }
  tree: TreeNode[]
}

function labelLanguage(l: LanguageInfo) {
  return l.name
}

function MemberCard({ m }: { m: Member }) {
  return (
    <li className="rounded-lg border p-3 bg-white/5">
      <div className="flex gap-3 items-baseline">
        <div className="font-mono text-lg">{m.lemma}</div>
        <div className="text-lg opacity-60">'{m.meaningGlosses.join(',')}'</div>
      </div>

      {m.meaningGlosses?.length ? (
        <div className="text-xs opacity-70">Status: {m.membershipStatus}</div>
      ) : null}

      {m.sourceBibkey ? (
        <div className="text-xs opacity-60">Source: {m.sourceBibkey}</div>
      ) : null}

      {m.memberNotes ? (
        <div className="text-xs opacity-60">Notes: {m.memberNotes}</div>
      ) : null}
    </li>
  )
}

function TreeNodeView({ node, depth }: { node: TreeNode; depth: number }) {
  const hasForms = node.members.length > 0

  return (
    <div className="space-y-2">
      <div className="flex items-baseline gap-3">
        <div className="font-semibold">{labelLanguage(node.language)}</div>
      </div>

      {hasForms ? (
        <ul className="space-y-2">
          {node.members.map((m) => (
            <MemberCard key={m.id} m={m} />
          ))}
        </ul>
      ) : null}

      {node.children.length ? (
        <div className="space-y-4">
          {node.children.map((ch) => (
            <div key={ch.language.id} className="flex gap-3">
              <div className="shrink-0" style={{ width: depth * 12 }} />
              <div className="w-[10px] opacity-30" aria-hidden>
                └
              </div>
              <div className="flex-1">
                <TreeNodeView node={ch} depth={depth + 1} />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function CognateSetMembersRoute() {
  const { cognateSetId } = Route.useParams()
  const search = Route.useSearch() as { rootLanguageId?: string | number }

  const id = Number(cognateSetId)

  const rootLanguageIdRaw = search?.rootLanguageId
  const rootLanguageId =
    rootLanguageIdRaw != null && rootLanguageIdRaw !== ''
      ? Number(rootLanguageIdRaw)
      : undefined

  const { data, isLoading, error } = useQuery<CognateSetPayload>({
    queryKey: ['cognate-set-members', id, rootLanguageId ?? null],
    queryFn: async () => {
      const qs =
        rootLanguageId != null && Number.isFinite(rootLanguageId)
          ? `?rootLanguageId=${rootLanguageId}`
          : ''
      const res = await fetch(`/demo/api/get-cognate-set-members/${id}${qs}`)
      if (!res.ok) throw new Error(await res.text())
      return res.json()
    },
    enabled: Number.isFinite(id),
  })

  if (!Number.isFinite(id)) return <div>Invalid cognateSetId</div>
  if (isLoading) return <div className="p-6">Loading cognate set…</div>
  if (error)
    return (
      <div className="p-6">
        Failed to load cognate set members
        <div className="text-xs opacity-70 mt-2">
          {(error as Error).message}
        </div>
      </div>
    )
  if (!data) return <div className="p-6">Not found</div>

  const { cognateSet, tree } = data

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Cognate Set #{cognateSet.id}</h1>

      <div className="rounded-lg border p-3 bg-white/5 space-y-1">
        <div className="text-sm opacity-80">
          Himalex ID: {cognateSet.himalexId ?? '—'}
        </div>
        <div className="text-sm opacity-80">
          STEDT ID: {cognateSet.stedtId ?? '—'}
        </div>
        {cognateSet.notes ? (
          <div className="text-sm opacity-80">Notes: {cognateSet.notes}</div>
        ) : null}
      </div>

      {tree.length === 0 ? (
        <div className="rounded-lg border p-3 bg-white/5">
          No members found for this cognate set.
        </div>
      ) : (
        <div className="space-y-10">
          {tree.map((root) => (
            <div
              key={root.language.id}
              className="rounded-lg border p-4 bg-white/5"
            >
              <TreeNodeView node={root} depth={0} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CognateSetMembersRoute

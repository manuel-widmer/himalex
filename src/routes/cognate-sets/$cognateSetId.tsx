import { createFileRoute } from '@tanstack/react-router'

import type { LanguageInfo } from '@/db/queries/get-languages'
import type { CognateSetMemberWithMeaning } from '@/db/helper/add-meaning-to-raw-cognate-set-members'
import type { TreeNode } from '@/db/helper/build-tree-structure'
import { getCognateSetMembersWithTreeFn } from '@/server/functions/get-cognate-set-with-tree.function'

export const Route = createFileRoute('/cognate-sets/$cognateSetId')({
  loader: async ({ params }) => {
    const cognateSetId = Number(params.cognateSetId)
    if (!Number.isFinite(cognateSetId)) {
      throw new Error('Invalid cognateSetId')
    }

    const result = await getCognateSetMembersWithTreeFn({
      data: { cognateSetId },
    })

    if (!result) throw new Error('Not found')

    return result
  },
  component: RouteComponent,
})

function labelLanguage(l: LanguageInfo) {
  return l.name
}

function MemberCard({ m }: { m: CognateSetMemberWithMeaning }) {
  return (
    <li className="rounded-lg border p-3 bg-white/5">
      <div className="flex gap-3 items-baseline">
        <div className="font-mono text-lg">{m.lemma}</div>
        <div className="text-lg opacity-60">
          '{(m.meaningGlosses ?? []).join(',')}'
        </div>
      </div>

      <div className="text-xs opacity-70">Status: {m.membershipStatus}</div>

      {m.sourceBibkey && (
        <div className="text-xs opacity-60">Source: {m.sourceBibkey}</div>
      )}

      {m.memberNotes && (
        <div className="text-xs opacity-60">Notes: {m.memberNotes}</div>
      )}
    </li>
  )
}

function TreeNodeView({ node, depth }: { node: TreeNode; depth: number }) {
  const hasForms = node.members.length > 0

  return (
    <div className="space-y-2">
      <div className="font-semibold">{labelLanguage(node.language)}</div>

      {hasForms && (
        <ul className="space-y-2">
          {node.members.map((m) => (
            <MemberCard key={m.id} m={m} />
          ))}
        </ul>
      )}

      {node.children.length > 0 && (
        <div className="space-y-4">
          {node.children.map((ch) => (
            <div key={ch.language.id} className="flex gap-3">
              <div style={{ width: depth * 12 }} />
              <div className="opacity-30">└</div>
              <div className="flex-1">
                <TreeNodeView node={ch} depth={depth + 1} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function RouteComponent() {
  const { cognateSetId } = Route.useParams()
  const id = Number(cognateSetId)

  if (!Number.isFinite(id)) return <div>Invalid cognateSetId</div>

  const data = Route.useLoaderData()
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
        {cognateSet.notes && (
          <div className="text-sm opacity-80">Notes: {cognateSet.notes}</div>
        )}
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

export default RouteComponent

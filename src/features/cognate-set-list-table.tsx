'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { CognateSetListItem } from '../server/functions/cognate-sets/get-cognate-set-list.function'

const columnHelpers = makeColumnHelper<CognateSetListItem>()

type CognateSetListTableProps = {
  cognateSets: Array<CognateSetListItem>
}

const columns = [
  columnHelpers.array((row) => [row.cognateSetId], {
    id: 'cognateSets',
    header: 'Cognate set',
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-2">
        <Link
          to="/cognate-sets/$cognateSetId"
          params={{
            cognateSetId: String(row.original.cognateSetId),
          }}
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          #{row.original.cognateSetId}
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      </div>
    ),
  }),

  columnHelpers.string((row) => row.pwh?.forms.join(' ~ ') ?? '', {
    id: 'pwhForms',
    header: 'PWH form',
    cell: ({ row }) => (
      <span className="font-linguistic">
        {row.original.pwh?.forms.join(' ~ ') ?? ''}
      </span>
    ),
  }),

  columnHelpers.gloss((row) => row.pwh?.gloss ?? '', {
    id: 'pwhGloss',
    header: 'PWH gloss',
  }),

  columnHelpers.string(
    (row) =>
      row.pst.map((lexicalItem) => lexicalItem.forms.join(' ⪤ ')).join(' '),
    {
      id: 'pstForms',
      header: 'PST form',
      cell: ({ row }) => (
        <div className="flex flex-col">
          {row.original.pst.map((lexicalItem) => (
            <div
              key={lexicalItem.id}
              className="font-linguistic mb-2 last:mb-0"
            >
              {lexicalItem.forms.join(' ⪤ ')}
            </div>
          ))}
        </div>
      ),
    },
  ),

  columnHelpers.string(
    (row) => row.pst.map((lexicalItem) => lexicalItem.gloss).join(' '),
    {
      id: 'pstGloss',
      header: 'PST gloss',
      cell: ({ row }) => (
        <div className="flex flex-col">
          {row.original.pst.map((lexicalItem) => (
            <div className="mb-2 last:mb-0" key={lexicalItem.id}>
              '{lexicalItem.gloss}'
            </div>
          ))}
        </div>
      ),
    },
  ),
]

export function CognateSetListTable({ cognateSets }: CognateSetListTableProps) {
  const table = useDataTable<CognateSetListItem>({
    data: cognateSets,
    columns,
    tableName: 'cognate-sets',
    enableGlobalFilter: true,
    enableColumnConfiguration: true,
    enableExport: true,
    enableSorting: true,
    autoResetPageIndex: false,
  })

  return <DataTable table={table} />
}

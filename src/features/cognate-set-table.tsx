'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { CognateSetListItem } from '../server/functions/cognate-sets/get-cognate-sets-list.function'
const columnHelpers = makeColumnHelper<CognateSetListItem>()

type CognateSetTableProps = {
  etyma: CognateSetListItem[]
}

const columns = [
  columnHelpers.string((row) => row.pwhForms?.join(' ~ ') ?? '', {
    id: 'pwhForms',
    header: 'PWH form',
  }),
  columnHelpers.string(
    (row) => row.pwhMeanings?.filter(Boolean).join(' ⪤ ') ?? '',
    {
      id: 'pwhGloss',
      header: 'PWH gloss',
    },
  ),
  columnHelpers.string((row) => row.pstForms?.join(' ') ?? '', {
    id: 'pstForms',
    header: 'PST form',
  }),
  columnHelpers.string(
    (row) => row.pstMeanings?.filter(Boolean).join(' ') ?? '',
    {
      id: 'pstGloss',
      header: 'PST gloss',
    },
  ),
  columnHelpers.array((row) => [row.cognateSetId], {
    id: 'cognateSets',
    header: 'Cognate sets',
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
]

export function CognateSetTable({ etyma }: CognateSetTableProps) {
  const table = useDataTable<CognateSetListItem>({
    data: etyma,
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

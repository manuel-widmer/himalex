'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type {Source} from '../server/functions/citations/get-citations-list.function';

const columnHelpers = makeColumnHelper<Source>()

type SourceOverviewTableProps = {
  sources: Array<Source>
}

export function SourceOverviewTable({ sources }: SourceOverviewTableProps) {
  const columns = [
    columnHelpers.string((row) => row.shortCitation, {
      header: 'Source',
      cell: ({ row }) => (
        <Link
          to="/sources/$sourceId"
          params={{
            sourceId: String(row.original.bibkey),
          }}
          className="inline-flex items-center gap-2 truncate font-medium text-primary hover:underline"
        >
          {row.original.shortCitation}
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      ),
    }),
  ]

  const table = useDataTable<Source>({
    data: sources,
    columns,
    tableName: 'sources',
    enableColumnConfiguration: true,
    enableExport: true,
    enableSorting: true,
  })

  return <DataTable table={table} />
}

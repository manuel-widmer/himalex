'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { Etymon } from '../server/functions/get-lexical-items-by-language-id.function'

const columnHelpers = makeColumnHelper<Etymon>()

type LanguageEtymaTableProps = {
  etyma: Etymon[]
}

const columns = [
  columnHelpers.string((row) => row.forms.join(' '), {
    id: 'forms',
    header: 'Forms',
    filterFn: 'includesString',
    cell: ({ row }) => row.original.forms.join(', '),
  }),
  columnHelpers.string('gloss', {
    header: 'Gloss',
  }),
  columnHelpers.string('citation', {
    id: 'source',
    header: 'Source',
    cell: ({ row }) => (
      <Link
        to="/sources/$sourceId"
        params={{
          sourceId: String(row.original.bibkey),
        }}
        className="inline-flex items-center gap-2 truncate font-medium text-primary hover:underline"
      >
        {row.original.citation}
        <ArrowRight className="size-4 shrink-0" />
      </Link>
    ),
  }),
  columnHelpers.string('cognateSetsId', {
    header: 'Cognate set',
    cell: ({ row }) => (
      <Link
        to="/cognate-sets/$cognateSetId"
        params={{
          cognateSetId: String(row.original.cognateSetsId),
        }}
        className="inline-flex items-center gap-2 truncate font-medium text-primary hover:underline"
      >
        #{row.original.cognateSetsId}
        <ArrowRight className="size-4 shrink-0" />
      </Link>
    ),
  }),
]

export function LanguageEtymaTable({ etyma }: LanguageEtymaTableProps) {
  const table = useDataTable<Etymon>({
    data: etyma,
    columns,
    tableName: 'language-etyma',
    enableColumnConfiguration: true,
    enableExport: true,
    enableSorting: true,
    autoResetPageIndex: false,
  })

  return <DataTable table={table} />
}

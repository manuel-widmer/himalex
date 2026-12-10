'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { LexicalItem } from '../server/mappers/aggregate-form-meaning-pairings-to-lexical-items'

const columnHelpers = makeColumnHelper<LexicalItem>()

type CognateSetDetailsTableProps = {
  lexicalItems: Array<LexicalItem>
}

const columns = [
  columnHelpers.string('languageName', {
    header: 'Language',
    size: 150,
  }),
  columnHelpers.string((row) => row.forms.join(' '), {
    id: 'forms',
    header: 'Forms',
    filterFn: 'includesString',
    cell: ({ row }) => (
      <span className="font-linguistic">{row.original.forms.join(', ')}</span>
    ),
    size: 150,
  }),
  columnHelpers.gloss('gloss', {
    header: 'Gloss',
    size: 150,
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
        className="inline-flex max-w-full items-center gap-2 font-medium text-primary hover:underline"
      >
        <span className="min-w-0">{row.original.citation}</span>
        <ArrowRight className="size-4 shrink-0" />
      </Link>
    ),
    size: 150,
  }),
  columnHelpers.string('etymologicalRemark', {
    header: 'Etymological remarks',
    size: 150,
  }),
  columnHelpers.etymologicalStatus((row) => row.etymologicalStatus, {
    header: 'Etymological status',
    size: 100,
  }),
  columnHelpers.string('etymologicalSource', {
    header: 'Etymological source',
    size: 150,
  }),
].map((column) => ({
  ...column,
  meta: { ...column.meta, wrap: 'wrap' as const },
}))

export function CognateSetDetailsTable({
  lexicalItems,
}: CognateSetDetailsTableProps) {
  const table = useDataTable<LexicalItem>({
    data: lexicalItems,
    columns,
    tableName: 'cognate-set-details',
    enableGlobalFilter: false,
    enableColumnConfiguration: false,
    enableExport: false,
    enableSorting: false,
    autoResetPageIndex: false,
  })

  return (
    <DataTable
      table={table}
      hidePagination
      tableClassName="table-fixed min-w-[1000px] [&_td]:whitespace-normal [&_td]:wrap-anywhere [&_th]:whitespace-normal"
    />
  )
}

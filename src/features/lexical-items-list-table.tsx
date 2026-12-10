'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { LexicalItem } from '../server/functions/lexical-items/get-lexical-items-list.function'

const columnHelpers = makeColumnHelper<LexicalItem>()

type LexicalItemsListTableProp = {
  lexicalItems: Array<LexicalItem>
}

const columns = [
  columnHelpers.string('languageName', {
    id: 'languageName',
    header: 'Language',
    size: 150,
  }),
  columnHelpers.string(
    (row) => row.forms.join(row.languageAbbreviation === 'PST' ? ' ⪤ ' : ' ~ '),
    {
      id: 'forms',
      header: 'Forms',
      size: 200,
      cell: ({ row }) => (
        <span className="font-linguistic">
          {row.original.forms.join(
            row.original.languageAbbreviation === 'PST' ? ' ⪤ ' : ' ~ ',
          )}
        </span>
      ),
    },
  ),
  columnHelpers.gloss('gloss', {
    id: 'gloss',
    header: 'Gloss',
    size: 250,
  }),
  columnHelpers.string('citation', {
    id: 'source',
    header: 'Source',
    size: 220,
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
  }),
].map((column) => ({
  ...column,
  meta: { ...column.meta, wrap: 'wrap' as const },
}))

export function LexicalItemsListTable({
  lexicalItems,
}: LexicalItemsListTableProp) {
  const table = useDataTable<LexicalItem>({
    data: lexicalItems,
    columns,
    tableName: 'lexical-item',
    enableColumnConfiguration: true,
    enableExport: true,
    enableSorting: true,
    autoResetPageIndex: false,
  })

  return (
    <DataTable
      table={table}
      tableClassName="table-fixed min-w-[820px] [&_td]:whitespace-normal [&_td]:wrap-anywhere [&_th]:whitespace-normal"
    />
  )
}

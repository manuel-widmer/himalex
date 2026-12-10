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
      cell: ({ row }) => (
        <span className="font-linguistic">
          {row.original.forms.join(
            row.original.languageAbbreviation === 'PST' ? ' ⪤ ' : ' ~ ',
          )}
        </span>
      ),
    },
  ),
  columnHelpers.string('gloss', {
    id: 'gloss',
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
]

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

  return <DataTable table={table} />
}

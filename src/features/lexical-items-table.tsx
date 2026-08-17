'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { LexicalItem } from '../server/functions/get-lexical-items.function'
const columnHelpers = makeColumnHelper<LexicalItem>()

type LexicalItemsTableProp = {
  lexicalItems: LexicalItem[]
}

const columns = [
  columnHelpers.string('languageName', {
    id: 'languageName',
    header: 'Language',
  }),
  columnHelpers.string(
    (row) => row.forms.join(row.languageAbbr === 'PST' ? ' ⪤ ' : ' ~ '),
    {
      id: 'forms',
      header: 'Forms',
    },
  ),
  columnHelpers.string((row) => row.meanings.join(', '), {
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
          sourceId: String(row.original.sourceBibkey),
        }}
        className="inline-flex items-center gap-2 truncate font-medium text-primary hover:underline"
      >
        {row.original.citation}
        <ArrowRight className="size-4 shrink-0" />
      </Link>
    ),
  }),
]

export function LexicalItemsTable({ lexicalItems }: LexicalItemsTableProp) {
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

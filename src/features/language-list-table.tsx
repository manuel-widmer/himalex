'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { Language } from '../server/functions/languages/get-languages-list.function'

const columnHelpers = makeColumnHelper<Language>()

type LanguageListTableProps = {
  languages: Array<Language>
}

export function LanguageListTable({ languages }: LanguageListTableProps) {
  const columns = [
    columnHelpers.string('id', {
      header: 'ID',
    }),
    columnHelpers.string((row) => row.name, {
      id: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <Link
          to="/lexical-items/$languageId"
          params={{
            languageId: String(row.original.id),
          }}
          className="inline-flex items-center gap-2 truncate font-medium text-primary hover:underline"
        >
          {row.original.name}
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      ),
    }),
    columnHelpers.string('abbreviation', {
      header: 'Abbreviation',
    }),
    columnHelpers.string('glottocode', {
      header: 'Glottocode',
    }),
    columnHelpers.string((row) => row.isocode ?? '—', {
      id: 'isocode',
      header: 'ISO code',
    }),
    columnHelpers.string((row) => (row.clade === null ? '—' : row.clade), {
      id: 'clade',
      header: 'Clade',
    }),
  ]

  const table = useDataTable<Language>({
    data: languages,
    columns,
    tableName: 'languages',
    enableColumnConfiguration: false,
    enableExport: false,
    enableGlobalFilter: false,
    enableSorting: false,
  })

  return <DataTable table={table} hidePagination />
}

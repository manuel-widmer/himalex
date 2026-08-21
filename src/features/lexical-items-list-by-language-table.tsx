'use no memo'

import { ArrowRight } from 'lucide-react'

import { makeColumnHelper } from '../components/data-table/column-helpers/index'
import { DataTable } from '../components/data-table/data-table'
import { useDataTable } from '../components/data-table/use-data-table'
import { Link } from '../components/ui/link'
import type { LexicalItemByLanguage } from '../server/functions/lexical-items/get-lexical-items-list-by-language.function'

const columnHelpers = makeColumnHelper<LexicalItemByLanguage>()

type LexicalItemsListByLanguageListTableProps = {
  lexicalItems: Array<LexicalItemByLanguage>
}

const columns = [
  columnHelpers.string((row) => row.forms.join(' '), {
    id: 'forms',
    header: 'Forms',
    filterFn: 'includesString',
    cell: ({ row }) => (
      <span className="font-linguistic">{row.original.forms.join(' ⪤ ')}</span>
    ),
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

  columnHelpers.string('etymologicalRemark', {
    id: 'etymologicalRemark',
    header: 'Etymological remarks',
  }),

  columnHelpers.etymologicalStatus((row) => row.etymologicalStatus, {
    id: 'etymologicalStatus',
    header: 'Etymological status',
  }),

  columnHelpers.string('etymologicalSource', {
    id: 'etymologicalSource',
    header: 'Etymological source',
  }),

  columnHelpers.reconstructionStatus((row) => row.reconstructionStatus, {
    id: 'reconstructionStatus',
    header: 'Reconstruction status',
  }),

  columnHelpers.array((row) => row.cognateSetIds, {
    id: 'cognateSets',
    header: 'Cognate sets',
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-1">
        {row.original.cognateSetSummaries.map((cognateSet) => (
          <Link
            key={cognateSet.id}
            to="/cognate-sets/$cognateSetId"
            params={{
              cognateSetId: String(cognateSet.id),
            }}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline mb-2 last:mb-0"
          >
            <span>#{cognateSet.id}</span>

            {cognateSet.pwh && (
              <>
                <span>PWH</span>

                <span className="font-linguistic">
                  {cognateSet.pwh.forms.join(' ~ ')}
                </span>

                <span>'{cognateSet.pwh.gloss}'</span>
              </>
            )}

            <ArrowRight className="size-4 shrink-0" />
          </Link>
        ))}
      </div>
    ),
  }),
]

export function LexicalItemsListByLanguageListTable({
  lexicalItems,
}: LexicalItemsListByLanguageListTableProps) {
  const languageStatus = lexicalItems[0]?.languageStatus
  const languageAbbreviation = lexicalItems[0]?.languageAbbreviation

  const table = useDataTable<LexicalItemByLanguage>({
    data: lexicalItems,
    columns,
    tableName: 'lexical-items-language-overview',
    enableColumnConfiguration: true,
    enableExport: true,
    enableSorting: true,
    autoResetPageIndex: false,
    initialState: {
      columnVisibility:
        languageAbbreviation === 'PST'
          ? {
              etymologicalRemark: false,
              etymologicalStatus: false,
              etymologicalSource: false,
              reconstructionStatus: false,
            }
          : languageStatus === 'attested'
            ? {
                reconstructionStatus: false,
              }
            : {
                etymologicalRemark: false,
                etymologicalStatus: false,
                etymologicalSource: false,
              },
    },
  })

  return <DataTable table={table} />
}

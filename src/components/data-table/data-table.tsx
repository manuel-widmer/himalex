'use no memo'

import { Button } from '../ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import {
  type ColumnDef,
  flexRender,
  type Header,
  type Table as ReactTable,
} from '@tanstack/react-table'
import cn from 'clsx'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
} from 'lucide-react'
import { useLayoutEffect, useState } from 'react'
import { TableConfiguration } from './data-table-configuration'
import { Export } from './data-table-export'
import { GlobalFilter } from './data-table-global-filter'

export function DataTable<T>({
  hidePagination,
  nonSticky,
  table,
}: {
  hidePagination?: boolean
  nonSticky?: boolean
  table: ReactTable<T>
}) {
  console.log('DataTable received table:', table)

  if (!table) {
    throw new Error('DataTable was rendered without a table prop')
  }

  const [headerHeight, setHeaderHeight] = useState(0)

  const hasFilteredData = table.getFilteredRowModel().rows.length > 0

  const getCellAlignment = (columnDef: ColumnDef<T>) => {
    const { meta } = columnDef
    return meta?.align ?? 'left'
  }

  const getCellWrap = (columnDef: ColumnDef<T>) => {
    const { meta } = columnDef
    return meta?.wrap ?? 'wrap'
  }

  useLayoutEffect(() => {
    const pageHeaderEl = document.getElementById('page-header')
    const contentHeaderEl = document.getElementById('content-header')
    if (pageHeaderEl || contentHeaderEl) {
      setHeaderHeight(
        Math.floor(pageHeaderEl?.offsetHeight ?? 0) +
          Math.floor(contentHeaderEl?.offsetHeight ?? 0) -
          1,
      )
    }
  }, [])

  return (
    <div className="gap-2">
      <div
        className={cn(
          'flex items-center justify-end gap-2 bg-background z-2',
          !nonSticky && 'sticky',
        )}
        style={{
          boxShadow: '0px 16px 16px hsl(var(--background))',
          top: headerHeight,
        }}
      >
        <div className="flex flex-col w-full">
          <div className="flex justify-end mb-2">
            <TableConfiguration table={table} />
            <Export table={table} />
          </div>
          <GlobalFilter table={table} />
        </div>
      </div>
      <div className="overflow-x-auto border-border border rounded-xl">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    colSpan={header.colSpan}
                    key={header.id}
                    style={{
                      minWidth: header.column.columnDef.minSize,
                      textWrap: getCellWrap(header.column.columnDef),
                      width: header.column.columnDef.size,
                    }}
                  >
                    {header.isPlaceholder ? null : (
                      <div className="flex items-center justify-between">
                        <span>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </span>
                        {header.column.getCanSort() && (
                          <TableSort header={header} />
                        )}
                      </div>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    align={getCellAlignment(cell.column.columnDef)}
                    key={cell.id}
                    style={{
                      // Compensate the extra space taken by the sort icon
                      paddingRight: cell.column.getCanSort()
                        ? '40px'
                        : undefined,
                      textWrap: getCellWrap(cell.column.columnDef),
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {!hasFilteredData && (
              <TableRow>
                <TableCell align="center" colSpan={100}>
                  There are no entries corresponding to your search parameters
                  ...
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {!hidePagination && <TablePagination table={table} />}
    </div>
  )
}

function TableSort<T>({ header }: { header: Header<T, unknown> }) {
  return (
    <Button
      variant="ghost"
      onClick={() => {
        header.column.toggleSorting(header.column.getIsSorted() === 'asc')
      }}
    >
      {header.column.getIsSorted() === 'asc' ? (
        <ChevronUp />
      ) : header.column.getIsSorted() === 'desc' ? (
        <ChevronDown />
      ) : (
        <ChevronsUpDown />
      )}
    </Button>
  )
}

type PaginationItem = number | 'ellipsis'

function getPaginationItems(
  pageIndex: number,
  pageCount: number,
): PaginationItem[] {
  const currentPage = pageIndex + 1

  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis', pageCount]
  }

  if (currentPage >= pageCount - 3) {
    return [
      1,
      'ellipsis',
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ]
  }

  return [
    1,
    'ellipsis',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis',
    pageCount,
  ]
}

function TablePagination<TData>({ table }: { table: ReactTable<TData> }) {
  const pageIndex = table.getState().pagination.pageIndex
  const pageCount = table.getPageCount()

  const pages = getPaginationItems(pageIndex, pageCount)

  return (
    <div className="flex items-center justify-start gap-2 py-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          table.previousPage()
        }}
        disabled={!table.getCanPreviousPage()}
      >
        <ChevronLeft className="w-4 h-4" />
        Previous
      </Button>

      {pages.map((page, index) =>
        page === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className="flex size-11 items-center justify-center"
          >
            …
          </span>
        ) : (
          <Button
            key={page}
            size="default"
            variant={page === pageIndex + 1 ? 'outline' : 'ghost'}
            onClick={() => {
              table.setPageIndex(page - 1)
            }}
            className="size-11 rounded-xl"
          >
            {page}
          </Button>
        ),
      )}

      <Button
        variant="ghost"
        size="default"
        onClick={() => {
          table.nextPage()
        }}
        disabled={!table.getCanNextPage()}
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  )
}

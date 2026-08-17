import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type RowData,
  type TableOptions,
} from '@tanstack/react-table'

import { useDownloadCsv } from '../../hooks/use-download-csv'
import { defaultPageSize } from './config'
import { ColumnConfigurationFeature } from './features/column-configuration'
import { ExportFeature, type ExportData } from './features/export'
import { useRouterQueryState } from './use-router-query-state'

export function useDataTable<TData extends RowData>(
  options: {
    tableName: string
  } & Omit<TableOptions<TData>, 'getCoreRowModel' | 'filterFns'>,
) {
  const initialState = {
    ...options.initialState,
    pagination: {
      pageSize: defaultPageSize,
      ...options.initialState?.pagination,
    },
  }
  const routerState = useRouterQueryState({ initialState })

  const downloadExport = useDownloadCsv()

  return useReactTable({
    _features: [ExportFeature, ColumnConfigurationFeature],
    autoResetPageIndex: false,
    enableGlobalFilter: true,
    enableSorting: true,
    filterFns: {},
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: routerState.onColumnFiltersChange,
    onColumnVisibilityChange: routerState.onColumnVisibilityChange,
    onGlobalFilterChange: routerState.onGlobalFilterChange,
    onPaginationChange: routerState.onPaginationChange,
    onSortingChange: routerState.onSortingChange,
    state: {
      columnFilters: routerState.columnFiltersState,
      columnVisibility: routerState.columnVisibilityState,
      globalFilter: routerState.globalFilterState,
      pagination: routerState.paginationState,
      sorting: routerState.sortingState,
    },
    onExport: async (data: ExportData) => {
      if (!options.enableExport) return
      const filename = 'export'
      downloadExport({
        ...data,
        filename,
      })
      await options.onExport?.(data)
    },
    ...options,
    initialState,
  })
}

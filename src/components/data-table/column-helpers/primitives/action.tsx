import type { ColumnHelper, DisplayColumnDef } from '@tanstack/react-table'

export function action<T>(helper: ColumnHelper<T>) {
  return (options: { id?: string } & Omit<DisplayColumnDef<T>, 'id'>) =>
    helper.display({
      enableColumnFilter: false,
      enableGlobalFilter: false,
      enableHiding: false,
      enableSorting: false,
      header: 'Action',
      id: 'action',
      ...options,
      meta: { enableExport: false, ...options.meta },
    })
}

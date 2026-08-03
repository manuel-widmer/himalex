import type { AccessorFn, ColumnHelper } from '@tanstack/react-table'

import type { ColumnOptions } from '../types'

export function boolean<T>(helper: ColumnHelper<T>) {
  return (
    accessor: AccessorFn<T, boolean>,
    options: ColumnOptions<T, { id: string }>,
  ) =>
    helper.accessor(
      (row, idx) => {
        const value = accessor(row, idx)
        return value ? true : false
      },
      {
        filterFn: 'arrIncludesSome',
        ...options,
        meta: { filterVariant: 'multiSelect', wrap: 'nowrap', ...options.meta },
      },
    )
}

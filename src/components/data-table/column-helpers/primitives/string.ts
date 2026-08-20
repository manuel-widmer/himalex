import { accessorNullishToUndefined, idFromOptions } from '../utils'
import type { ColumnHelper } from '@tanstack/react-table'

import type { Accessor, ColumnOptions } from '../types'

export function string<T>(helper: ColumnHelper<T>) {
  return (accessor: Accessor<T>, options: ColumnOptions<T>) =>
    helper.accessor(accessorNullishToUndefined(accessor), {
      filterFn: 'arrIncludesSome',
      id: idFromOptions(options) ?? 'string',
      sortUndefined: 'last',
      ...options,
      meta: { filterVariant: 'combobox', wrap: 'nowrap', ...options.meta },
    })
}

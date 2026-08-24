import type { AccessorFn } from '@tanstack/react-table'

import type { EtymologicalStatus } from '@/db/schema'

import type { ColumnHelperPrimitives } from '../primitives'
import type { ColumnOptions } from '../types'
import { EtymologicalStatusBadge } from '@/components/ui/etymological-status-badge'

export function etymologicalStatus<T>(primitives: ColumnHelperPrimitives<T>) {
  return (
    accessor: AccessorFn<T, EtymologicalStatus | null>,
    options: ColumnOptions<T>,
  ) =>
    primitives.string((row, index) => accessor(row, index), {
      ...options,
      cell: ({ row }) => {
        const status = accessor(row.original, row.index)

        if (!status) {
          return null
        }

        return <EtymologicalStatusBadge status={status} />
      },
    })
}

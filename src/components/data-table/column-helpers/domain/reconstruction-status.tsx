import type { AccessorFn } from '@tanstack/react-table'

import type { ReconstructionStatus } from '@/db/schema'

import type { ColumnHelperPrimitives } from '../primitives'
import type { ColumnOptions } from '../types'
import { ReconstructionStatusBadge } from '@/components/ui/reconstruction-status-badge'

export function reconstructionStatus<T>(primitives: ColumnHelperPrimitives<T>) {
  return (
    accessor: AccessorFn<T, ReconstructionStatus | null>,
    options: ColumnOptions<T>,
  ) =>
    primitives.string((row, index) => accessor(row, index), {
      ...options,
      cell: ({ row }) => {
        const status = accessor(row.original, row.index)

        if (!status) {
          return null
        }

        return <ReconstructionStatusBadge status={status} />
      },
    })
}

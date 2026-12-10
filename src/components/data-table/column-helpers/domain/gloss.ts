import type { ColumnHelperPrimitives } from '../primitives'
import type { Accessor, ColumnOptions } from '../types'

export function gloss<T>(primitives: ColumnHelperPrimitives<T>) {
  return (accessor: Accessor<T>, options: ColumnOptions<T>) =>
    primitives.string(accessor, {
      ...options,
      cell: ({ getValue }) => {
        const value = getValue()
        return typeof value === 'string' && value ? `'${value}'` : null
      },
    })
}

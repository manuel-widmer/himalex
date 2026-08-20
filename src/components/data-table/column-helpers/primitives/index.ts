





import { action } from './action'
import { array } from './array'
import { boolean } from './boolean'
import { string } from './string'
import type { ColumnHelper } from '@tanstack/react-table'

export type ColumnHelperPrimitives<T> = ReturnType<
  typeof makeColumnHelperPrimitives<T>
>

export function makeColumnHelperPrimitives<T>(helper: ColumnHelper<T>) {
  return {
    action: action<T>(helper),
    array: array<T>(helper),
    boolean: boolean<T>(helper),
    string: string<T>(helper),
  }
}

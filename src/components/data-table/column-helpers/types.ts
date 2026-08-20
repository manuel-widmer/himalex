import type {
  AccessorFnColumnDefBase,
  ColumnHelper,
} from '@tanstack/react-table'

export type Accessor<T> = Parameters<ColumnHelper<T>['accessor']>[0]
export type ColumnOptions<
  T,
  TCustomOptions extends Record<string, unknown> = {},
> = {
  meta?: AccessorFnColumnDefBase<T>['meta']
} & TCustomOptions &
  Options<T>
type Options<T> = Parameters<ColumnHelper<T>['accessor']>[1]

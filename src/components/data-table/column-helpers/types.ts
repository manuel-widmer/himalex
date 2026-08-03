import type {
  AccessorFnColumnDefBase,
  ColumnHelper,
} from "@tanstack/react-table";

export type Accessor<T> = Parameters<ColumnHelper<T>["accessor"]>[0];
export type ColumnOptions<
  T,
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  CustomOptions extends Record<string, unknown> = {},
> = {
  meta?: AccessorFnColumnDefBase<T>["meta"];
} & CustomOptions &
  Options<T>;
type Options<T> = Parameters<ColumnHelper<T>["accessor"]>[1];

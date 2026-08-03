/* eslint-disable @typescript-eslint/consistent-type-definitions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-empty-object-type */
import type { RowData } from "@tanstack/react-table";

import type { ColumnConfigurationOptions } from "./features/column-configuration";
import type { ExportInstance, ExportOptions } from "./features/export";

export * from "./data-table";
export * from "./use-data-table";

export type FilterVariant =
  | "combobox"
  | "dateRange"
  | "multiSelect"
  | "numberRange";

export type GlobalFilterType = "dateString";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: "center" | "left" | "right";
    enableExport?: boolean;
    exportFn?: (
      item: TData,
      index: number,
    ) => null | number | string | undefined;
    filterVariant?: FilterVariant;
    /** how to treat column value in global filter */
    globalFilterType?: GlobalFilterType;
    wrap?: "nowrap" | "wrap";
  }

  // interface FilterFns {
  //   inDateRange: FilterFn<unknown>;
  // }

  interface Table<TData extends RowData> extends ExportInstance {}

  interface TableOptionsResolved<TData extends RowData>
    extends ColumnConfigurationOptions, ExportOptions {}
}

import { idFromOptions } from "../utils";
import type { AccessorFn, ColumnHelper } from "@tanstack/react-table";

import type { ColumnOptions } from "../types";

export function array<T>(helper: ColumnHelper<T>) {
  return (
    accessor: AccessorFn<T, undefined | Array<unknown>>,
    options: ColumnOptions<T>,
  ) =>
    helper.accessor(accessor, {
      cell: ({ row }) => {
        const value = accessor(row.original, row.index);
        return renderArray(value);
      },
      enableSorting: false,
      filterFn: "arrIncludesSome",
      id: idFromOptions(options) ?? "array",
      ...options,
      meta: {
        exportFn: (item, idx) => {
          const value = accessor(item, idx);
          return renderArray(value);
        },
        filterVariant: "combobox",
        wrap: "nowrap",
        ...options.meta,
      },
    });
}

function renderArray(value?: Array<unknown>) {
  if (!value || !Array.isArray(value)) return;
  return value.sort().join(", ");
}

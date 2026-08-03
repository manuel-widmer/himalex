import type { AccessorFn } from "@tanstack/react-table";

import type { Accessor, ColumnOptions } from "./types";

export function accessorNullishToUndefined<T>(accessor: Accessor<T>) {
  return (row: T, index: number) => {
    let value: unknown = undefined;

    if (typeof accessor === "function") {
      const accessorFn = accessor as AccessorFn<T>;
      value = accessorFn(row, index);
    } else {
      const accessorKey = accessor as keyof T;
      value = row[accessorKey];
    }

    if (value === null || (typeof value === "string" && value.trim() === "")) {
      return undefined;
    }
    return value;
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function idFromOptions(options?: ColumnOptions<any>) {
  if (!options) return;

  let id: string | undefined;
  if ("id" in options) id = options.id;
  if ("accessor" in options && typeof options.accessor === "string")
    id = options.accessor;
  if ("header" in options && typeof options.header === "string")
    id = options.header;

  return id?.length === 0 ? undefined : id;
}

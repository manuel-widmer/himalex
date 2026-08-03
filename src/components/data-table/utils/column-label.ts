import type { Column, Header, Table } from "@tanstack/react-table";
import type { ReactNode } from "react";

export function columnLabel<T>(column: Column<T>, table: Table<T>) {
  if (typeof column.columnDef.header === "string") {
    return column.columnDef.header;
  }

  if (typeof column.columnDef.header === "function") {
    const headerContext = {
      column,
      header: { column } as Header<T, unknown>,
      table,
    };
    return column.columnDef.header(headerContext) as ReactNode;
  }

  return column.id;
}

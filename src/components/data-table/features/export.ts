import type {
  Cell,
  Column,
  Header,
  Row,
  RowData,
  Table,
  TableFeature,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

export type ExportData = {
  columns: Array<{ header: string; key: string }>;
  data: Array<ExportRow>;
};

export type ExportInstance = {
  export: () => ExportData;
};

export type ExportOptions = {
  enableExport?: boolean;
  onExport?: (data: ExportData) => Promise<void> | void;
};

type ExportRow = Record<string, null | number | string | undefined>;

export const ExportFeature: TableFeature = {
  createTable: <TData extends RowData>(table: Table<TData>): void => {
    const exportEnabled = (column: Column<TData>) =>
      column.columnDef.meta?.enableExport !== false;

    const extractHeader = (column: Column<TData>) => {
      const { columnDef } = column;
      let value = column.id;

      if (typeof columnDef.header === "string") {
        value = columnDef.header;
      }

      if (typeof columnDef.header === "function") {
        const headerContext = {
          column,
          header: { column } as Header<TData, unknown>,
          table,
        };
        const content = columnDef.header(headerContext) as ReactNode;
        if (typeof content === "string") value = content;
      }

      return { header: value, key: column.id };
    };

    const getCellValue = (
      cell: Cell<TData, unknown>,
      row: Row<TData>,
      idx: number,
    ) => {
      let value;
      if (cell.column.columnDef.meta?.exportFn) {
        value = cell.column.columnDef.meta.exportFn(row.original, idx);
      } else {
        value = cell.getValue();
      }

      if (typeof value === "string" || typeof value === "number") {
        return value;
      }
    };

    table.export = () => {
      const columns = table
        .getAllLeafColumns()
        .filter(exportEnabled)
        .map(extractHeader);

      const { rows } = table.getCoreRowModel();
      const data = rows.map((row, rowIdx) =>
        row
          .getAllCells()
          .filter((cell) => exportEnabled(cell.column))
          .reduce<ExportRow>((acc, cell) => {
            const value = getCellValue(cell, row, rowIdx);
            if (value) {
              acc[cell.column.id] = value;
            }
            return acc;
          }, {}),
      );

      return { columns, data };
    };
  },

  getDefaultOptions: (): ExportOptions => {
    return { enableExport: false } as ExportOptions;
  },
};

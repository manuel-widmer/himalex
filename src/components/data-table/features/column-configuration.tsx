import type { TableFeature } from "@tanstack/react-table";

export type ColumnConfigurationOptions = {
  enableColumnConfiguration?: boolean;
};

export const ColumnConfigurationFeature: TableFeature = {
  getDefaultOptions: (): ColumnConfigurationOptions => {
    return { enableColumnConfiguration: false } as ColumnConfigurationOptions;
  },
};

export type PageSize = (typeof pageSizes)[number];

export const pageSizes = [50, 100, 500, 1000] as const;
export const defaultPageSize = 50 satisfies PageSize;

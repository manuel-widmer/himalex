import { useNavigate, useSearch } from "@tanstack/react-router";
import type {
  ColumnFiltersState,
  InitialTableState,
  OnChangeFn,
  PaginationState,
  SortingState,
  Updater,
  VisibilityState,
} from "@tanstack/react-table";
import { useState } from "react";
import { z } from "zod";

import { defaultPageSize } from "./config";

const searchStateSchema = z.object({
  filters: z.array(
    z.object({
      id: z.string(),
      value: z.unknown(),
    }),
  ),
  globalFilter: z.string(),
  pagination: z.object({ pageIndex: z.number(), pageSize: z.number() }),
  sorting: z.array(
    z.object({
      desc: z.boolean(),
      id: z.string(),
    }),
  ),
  visibility: z.record(z.string(), z.boolean()),
});

type SearchState = z.infer<typeof searchStateSchema>;

const parseSearchFilterState = (
  search: unknown,
  initialState: InitialTableState,
) => {
  const searchSchema = searchStateSchema
    .pick({ filters: true })
    .catch({ filters: initialState.columnFilters ?? [] });

  return searchSchema.parse(search).filters as ColumnFiltersState;
};

const parseSearchSortingState = (
  search: unknown,
  initialState: InitialTableState,
) => {
  const searchSchema = searchStateSchema
    .pick({ sorting: true })
    .catch({ sorting: initialState.sorting ?? [] });

  return searchSchema.parse(search).sorting;
};

const parseGlobalFilterState = (
  search: unknown,
  initialState: InitialTableState,
) => {
  const searchSchema = searchStateSchema.pick({ globalFilter: true }).catch({
    globalFilter: (initialState.globalFilter as string | undefined) ?? "",
  });

  return searchSchema.parse(search).globalFilter;
};

const parsePaginationState = (
  search: unknown,
  initialState: InitialTableState,
) => {
  const searchSchema = searchStateSchema.pick({ pagination: true }).catch({
    pagination: {
      pageIndex: initialState.pagination?.pageIndex ?? 0,
      pageSize: initialState.pagination?.pageSize ?? defaultPageSize,
    },
  });

  return searchSchema.parse(search).pagination;
};

const parseVisibilityState = (
  search: unknown,
  initialState: InitialTableState,
) => {
  const searchSchema = searchStateSchema.pick({ visibility: true }).catch({
    visibility: initialState.columnVisibility ?? {},
  });

  return searchSchema.parse(search).visibility;
};

export function useRouterQueryState({
  initialState,
}: {
  initialState: InitialTableState;
}) {
  const navigate = useNavigate();
  const search: unknown = useSearch({ strict: false });

  const [paginationState, setPaginationState] = useState(() =>
    parsePaginationState(search, initialState),
  );

  const [globalFilterState, setGlobalFilterState] = useState(() =>
    parseGlobalFilterState(search, initialState),
  );
  const [sortingState, setSortingState] = useState(() =>
    parseSearchSortingState(search, initialState),
  );
  const [columnFiltersState, setColumnFilterState] = useState(() =>
    parseSearchFilterState(search, initialState),
  );

  const [columnVisibilityState, setColumnVisibilityState] = useState(() =>
    parseVisibilityState(search, initialState),
  );

  const saveStateToUrl = (state: Partial<SearchState>) => {
    void navigate({
      replace: true,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      search: ((prev: Record<string, unknown>) => {
        return { ...prev, ...state };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }) as any,
    });
  };

  const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const nextState = getNextState(updater, paginationState);
    saveStateToUrl({ pagination: nextState });
    setPaginationState(nextState);
  };

  const onGlobalFilterChange: OnChangeFn<string> = (updater) => {
    const nextState = getNextState(updater, globalFilterState);
    saveStateToUrl({ globalFilter: nextState });
    setGlobalFilterState(nextState);
  };

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    const nextState = getNextState(updater, sortingState);
    saveStateToUrl({ sorting: nextState });
    setSortingState(nextState);
  };

  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
    const nextState = getNextState(updater, columnFiltersState);
    saveStateToUrl({ filters: nextState });
    setColumnFilterState(nextState);
  };

  const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (updater) => {
    const nextState = getNextState(updater, columnVisibilityState);
    saveStateToUrl({ visibility: nextState });
    setColumnVisibilityState(nextState);
  };

  return {
    columnFiltersState,
    columnVisibilityState,
    globalFilterState,
    onColumnFiltersChange,
    onColumnVisibilityChange,
    onGlobalFilterChange,
    onPaginationChange,
    onSortingChange,
    paginationState,
    sortingState,
  };
}

function getNextState<T>(updater: Updater<T>, prev: T) {
  return updater instanceof Function ? updater(prev) : updater;
}

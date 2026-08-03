import { createColumnHelper } from "@tanstack/react-table";
import { makeColumnHelperPrimitives } from "./primitives";

export function makeColumnHelper<T>() {
  const tanstackHelper = createColumnHelper<T>();
  const primitives = makeColumnHelperPrimitives<T>(tanstackHelper);
  return {
    ...primitives,
  };
}

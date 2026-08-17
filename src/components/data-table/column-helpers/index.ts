import { createColumnHelper } from '@tanstack/react-table'
import { makeColumnHelperPrimitives } from './primitives'
import { etymologicalStatus } from './domain/etymological-status'
import { reconstructionStatus } from './domain/reconstruction-status'

export function makeColumnHelper<T>() {
  const tanstackHelper = createColumnHelper<T>()
  const primitives = makeColumnHelperPrimitives<T>(tanstackHelper)
  return {
    ...primitives,
    etymologicalStatus: etymologicalStatus<T>(primitives),
    reconstructionStatus: reconstructionStatus<T>(primitives),
  }
}

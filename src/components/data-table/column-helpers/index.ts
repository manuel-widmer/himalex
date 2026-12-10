import { createColumnHelper } from '@tanstack/react-table'

import { etymologicalStatus } from './domain/etymological-status'
import { gloss } from './domain/gloss'
import { reconstructionStatus } from './domain/reconstruction-status'
import { makeColumnHelperPrimitives } from './primitives'

export function makeColumnHelper<T>() {
  const tanstackHelper = createColumnHelper<T>()
  const primitives = makeColumnHelperPrimitives<T>(tanstackHelper)
  return {
    ...primitives,
    etymologicalStatus: etymologicalStatus<T>(primitives),
    gloss: gloss<T>(primitives),
    reconstructionStatus: reconstructionStatus<T>(primitives),
  }
}

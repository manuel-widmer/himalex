import { Settings } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { columnLabel } from './utils/column-label'
import type { Column, Table } from '@tanstack/react-table'

export function TableConfiguration<T>({ table }: { table: Table<T> }) {
  const [open, setOpen] = useState(false)
  const [visibility, setVisibility] = useState<Record<string, boolean>>({})

  const allColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide())

  const makeState = (getState: (column: Column<T>) => boolean) =>
    Object.fromEntries(
      allColumns.map((column) => [column.id, getState(column)]),
    )

  const handleOpen = () => {
    setVisibility(makeState((column) => column.getIsVisible()))
    setOpen(true)
  }

  const handleSubmit = () => {
    table.setColumnVisibility(
      makeState((column) => visibility[column.id] ?? column.getIsVisible()),
    )
    setOpen(false)
  }

  // const applyStandardSettings = () => {
  //   const initialState = table.initialState.columnVisibility
  //   setVisibility(makeState((column) => initialState[column.id] ?? true))
  // }

  const isChecked = (column: Column<T>) => !!visibility[column.id]

  const toggleAll = () => {
    const allChecked = allColumns.every(isChecked)
    setVisibility(makeState(() => !allChecked))
  }

  if (!table.options.enableColumnConfiguration) return null

  const isAllChecked = allColumns.every(isChecked)
  const isIndeterminate = !isAllChecked && allColumns.some(isChecked)
  const isAllUnchecked = !isAllChecked && !isIndeterminate

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="sm" onClick={handleOpen}>
        <Settings className="mr-1 size-4" />
        Adjust columns
      </Button>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Adjust columns</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <label className="mb-4 flex items-center gap-2">
            <Checkbox
              checked={isIndeterminate ? 'indeterminate' : isAllChecked}
              onCheckedChange={toggleAll}
            />
            <span>Select all</span>
          </label>

          {allColumns.map((column) => (
            <label key={column.id} className="flex items-center gap-2">
              <Checkbox
                checked={!!visibility[column.id]}
                onCheckedChange={(checked) => {
                  setVisibility((prev) => ({
                    ...prev,
                    [column.id]: checked === true,
                  }))
                }}
              />{' '}
              <span>{columnLabel(column, table)}</span>
            </label>
          ))}
        </div>

        <DialogFooter>
          {/* <Button variant="ghost" onClick={applyStandardSettings}>
            {t('tableConfiguration.standardSettings')}
          </Button> */}

          <Button
            variant="secondary"
            onClick={() => {
              setOpen(false)
            }}
          >
            Cancel
          </Button>

          <Button disabled={isAllUnchecked} onClick={handleSubmit}>
            Save settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

import { Search } from 'lucide-react'
import { Input } from '../ui/input'
import type { Table } from '@tanstack/react-table'
import type * as React from 'react'


export function GlobalFilter<T>({
  table,
  ...props
}: {
  table: Table<T>
} & React.ComponentProps<typeof Input>) {
  if (!table.options.enableGlobalFilter) return null

  return (
    <div className="relative w-full mb-14">
      <Input
        defaultValue={
          (table.getState().globalFilter as string | undefined) ?? ''
        }
        onChange={(event) => {
          table.setGlobalFilter(event.target.value)
        }}
        placeholder={'Search table ...'}
        {...props}
      />
      <Search className="absolute right-2 top-1/4 h-4 w-4" />
    </div>
  )
}

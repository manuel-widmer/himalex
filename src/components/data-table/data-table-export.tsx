import { Download } from 'lucide-react'

import { Button } from '../ui/button'
import type { Table } from '@tanstack/react-table'

export function Export<T>({ table }: { table: Table<T> }) {
  if (!table.options.enableExport) return null

  return (
    <Button
      onClick={async () => {
        if (!table.options.onExport) {
          console.warn('export callback not set')
          return
        }
        const data = table.export()
        await table.options.onExport(data)
      }}
      size="sm"
      variant="ghost"
    >
      <Download className="mr-1 size-4" />
      Export table (CSV)
    </Button>
  )
}

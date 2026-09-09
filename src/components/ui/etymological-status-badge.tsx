import React from 'react'

import { Badge } from './badge'
import type { EtymologicalStatus } from '@/db/schema'
import { cn } from '@/lib/utils'

const config: Record<EtymologicalStatus, { color: string }> = {
  genuine: {
    color: 'bg-blue-50 text-blue-700',
  },
  'possibly borrowed': {
    color: 'bg-amber-50 text-amber-700',
  },
  borrowed: {
    color: 'bg-rose-50 text-rose-700',
  },
}

type EtymologicalStatusBadgeProps = {
  status: EtymologicalStatus
} & React.ComponentProps<typeof Badge>

export const EtymologicalStatusBadge = ({
  status,
  className,
  ...props
}: EtymologicalStatusBadgeProps) => {
  return (
    <Badge className={cn(config[status].color, className)} {...props}>
      {status}
    </Badge>
  )
}

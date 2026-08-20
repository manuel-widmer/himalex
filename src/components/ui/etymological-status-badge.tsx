import React from 'react'

import { Badge } from './badge'
import type { EtymologicalStatus } from '@/db/schema'
import { cn } from '@/lib/utils'





const config: Record<EtymologicalStatus, { color: string }> = {
  genuine: {
    color: 'bg-slate-100 text-slate-700',
  },
  'possibly borrowed': {
    color: 'bg-violet-50 text-violet-700',
  },
  borrowed: {
    color: 'bg-pink-50 text-pink-700',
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

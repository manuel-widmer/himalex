import React from 'react'

import { Badge } from './badge'
import type { ReconstructionStatus } from '@/db/schema'
import { cn } from '@/lib/utils'

const config: Record<ReconstructionStatus, { color: string }> = {
  confident: {
    color: 'bg-teal-500 text-teal-100',
  },
  tentative: {
    color: 'bg-teal-100 text-teal-500',
  },
  speculative: {
    color: 'bg-slate-50 text-slate-500',
  },
}

type ReconstructionStatusBadgeProps = {
  status: ReconstructionStatus
} & React.ComponentProps<typeof Badge>

export const ReconstructionStatusBadge = ({
  status,
  className,
  ...props
}: ReconstructionStatusBadgeProps) => {
  return (
    <Badge className={cn(config[status].color, className)} {...props}>
      {status}
    </Badge>
  )
}

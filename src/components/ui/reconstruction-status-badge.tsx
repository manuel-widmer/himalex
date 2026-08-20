import React from 'react'

import { Badge } from './badge'
import type { ReconstructionStatus } from '@/db/schema'
import { cn } from '@/lib/utils'





const config: Record<ReconstructionStatus, { color: string }> = {
  confident: {
    color: 'bg-green-100 text-green-700',
  },
  tentative: {
    color: 'bg-yellow-50 text-yellow-700',
  },
  speculative: {
    color: 'bg-red-50 text-red-700',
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

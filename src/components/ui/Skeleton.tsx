import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangular' | 'circular' | 'text'
}

export function Skeleton({ className, variant = 'rectangular', ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-surface-3 rounded-md',
        variant === 'circular' && 'rounded-full',
        variant === 'text' && 'h-4 w-3/4 rounded-xs',
        className
      )}
      {...props}
    />
  )
}

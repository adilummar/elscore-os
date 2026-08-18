import * as React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  outline?: boolean
}

export function Badge({ className, variant = 'neutral', outline = false, children, ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        // Base
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-[11px] font-bold tracking-widest uppercase select-none',
        
        // Solid Variant
        !outline && [
          variant === 'success' && 'bg-success/10 text-success',
          variant === 'warning' && 'bg-warning/10 text-warning',
          variant === 'danger' && 'bg-error/10 text-error',
          variant === 'info' && 'bg-accent/10 text-accent',
          variant === 'neutral' && 'bg-surface-2 text-text'
        ],

        // Outline Variant
        outline && [
          'bg-transparent border border-current',
          variant === 'success' && 'text-success',
          variant === 'warning' && 'text-warning',
          variant === 'danger' && 'text-error',
          variant === 'info' && 'text-accent',
          variant === 'neutral' && 'text-text border-border-color'
        ],

        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

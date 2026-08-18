import * as React from 'react'
import { cn } from '@/lib/utils'

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  label?: string
}

export function Divider({ className, orientation = 'horizontal', label, ...props }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        className={cn('w-[1px] bg-border min-h-[1em] self-stretch mx-4', className)}
        role="separator"
        {...props}
      />
    )
  }

  return (
    <div
      className={cn('w-full flex items-center gap-4 my-6', className)}
      role="separator"
      {...props}
    >
      <div className="flex-1 h-[1px] bg-border-color" />
      {label && (
        <span className="text-xs font-semibold text-text-subtle uppercase tracking-wider select-none">
          {label}
        </span>
      )}
      {label && <div className="flex-1 h-[1px] bg-border-color" />}
    </div>
  )
}

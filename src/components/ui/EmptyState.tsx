'use client'

import * as React from 'react'
import { FolderOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title: string
  description: string
  actionLabel?: string
  onActionClick?: () => void
}

export function EmptyState({
  className,
  icon,
  title,
  description,
  actionLabel,
  onActionClick,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'w-full flex flex-col items-center justify-center text-center p-10 border border-dashed border-border-color rounded-xl bg-surface select-none max-w-lg mx-auto',
        className
      )}
      {...props}
    >
      {/* Icon Wrapper */}
      <div className="h-12 w-12 rounded-lg bg-surface-2 border border-border-color flex items-center justify-center text-text-muted mb-4 shadow-sm shrink-0">
        {icon || <FolderOpen size={22} />}
      </div>

      {/* Text Info */}
      <h3 className="text-base font-bold text-text mb-1.5 tracking-tight">
        {title}
      </h3>
      <p className="text-sm text-text-muted max-w-sm mb-6 leading-normal">
        {description}
      </p>

      {/* Optional Action trigger */}
      {actionLabel && onActionClick && (
        <Button variant="primary" onClick={onActionClick}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

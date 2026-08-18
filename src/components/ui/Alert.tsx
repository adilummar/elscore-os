'use client'

import * as React from 'react'
import { CheckCircle2, AlertTriangle, AlertCircle, Info as InfoIcon, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info'
  title?: string
  onClose?: () => void
}

export function Alert({ className, variant = 'info', title, children, onClose, ...props }: AlertProps) {
  const Icon = {
    success: CheckCircle2,
    warning: AlertTriangle,
    danger: AlertCircle,
    info: InfoIcon,
  }[variant]

  return (
    <div
      role="alert"
      className={cn(
        'w-full flex items-start gap-3.5 p-4 rounded-lg border text-sm transition-all duration-200 select-text',
        variant === 'success' && 'bg-success/10 border-success/20 text-success',
        variant === 'warning' && 'bg-warning/10 border-warning/20 text-warning',
        variant === 'danger' && 'bg-error/10 border-error/20 text-error',
        variant === 'info' && 'bg-accent/10 border-accent/20 text-accent',
        className
      )}
      {...props}
    >
      {/* Status Icon */}
      <Icon size={18} className="shrink-0 mt-0.5" />

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col gap-1">
        {title && <h5 className="font-bold tracking-tight m-0">{title}</h5>}
        {children && <div className="text-xs leading-relaxed opacity-90">{children}</div>}
      </div>

      {/* Dismiss trigger */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md hover:bg-surface-3 transition-colors shrink-0 text-current opacity-80 hover:opacity-100 cursor-pointer"
          aria-label="Dismiss alert"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}

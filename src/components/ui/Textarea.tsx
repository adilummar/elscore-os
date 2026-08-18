'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
  rows?: number
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, required, rows = 4, id, ...props }, ref) => {
    const generatedId = React.useId()
    const textareaId = id ?? generatedId

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-xs font-semibold text-text-muted tracking-wider uppercase flex items-center gap-1 select-none"
          >
            {label}
            {required && <span className="text-error" aria-hidden="true">*</span>}
          </label>
        )}

        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          className={cn(
            'w-full py-2.5 px-3.5 bg-surface-3 border border-border-color rounded-lg text-sm text-text placeholder:text-text-subtle transition-all duration-150 outline-none select-text resize-y',
            'focus:border-accent focus:ring-2 focus:ring-accent-ring',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-2',
            error && 'border-error/50 focus:border-error focus:ring-error-subtle',
            className
          )}
          required={required}
          {...props}
        />

        {error ? (
          <p className="text-xs text-error font-medium" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-text-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

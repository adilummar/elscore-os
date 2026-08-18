'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const generatedId = React.useId()
    const radioId = id ?? generatedId

    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={radioId}
          className="inline-flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="relative flex items-center">
            <input
              id={radioId}
              ref={ref}
              type="radio"
              className="sr-only peer"
              {...props}
            />
            {/* Custom Radio Circle */}
            <div
              className={cn(
                'h-5 w-5 rounded-full border border-border-color bg-surface-3 flex items-center justify-center transition-all duration-150',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
                'peer-checked:border-accent peer-checked:text-accent',
                'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:bg-surface-2',
                error && 'border-error/50 peer-focus-visible:ring-error',
                className
              )}
            >
              {/* Inner Circle */}
              <div className="h-2.5 w-2.5 rounded-full bg-accent opacity-0 scale-75 transition-all duration-150 peer-checked:opacity-100 peer-checked:scale-100" />
            </div>
          </div>

          {label && (
            <span className="text-sm font-medium text-text select-none group-hover:text-text/90">
              {label}
            </span>
          )}
        </label>

        {error && (
          <p className="text-xs text-error font-medium pl-8" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }
)
Radio.displayName = 'Radio'

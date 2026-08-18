'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  required?: boolean
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, required, id, ...props }, ref) => {
    // useId must be called at the top level of a component/hook.
    // forwardRef render fn is treated as a component by React, so this is valid.
    const generatedId = React.useId()
    const checkboxId = id ?? generatedId

    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={checkboxId}
          className="inline-flex items-start gap-3 cursor-pointer select-none group"
        >
          <div className="relative flex items-center mt-0.5">
            <input
              id={checkboxId}
              ref={ref}
              type="checkbox"
              className="sr-only peer"
              required={required}
              {...props}
            />
            {/* Custom Checkbox Box */}
            <div
              className={cn(
                'h-5 w-5 rounded-md border border-border-color bg-surface-3 flex items-center justify-center transition-all duration-150',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
                'peer-checked:bg-accent peer-checked:border-accent peer-checked:text-white',
                'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:bg-surface-2',
                error && 'border-error/50 peer-focus-visible:ring-error',
                className
              )}
            >
              {/* Checkmark Icon */}
              <svg
                className="h-3.5 w-3.5 opacity-0 scale-75 transition-all duration-150 peer-checked:opacity-100 peer-checked:scale-100"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="3.5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          {label && (
            <span className="text-sm font-medium text-text select-none group-hover:text-text/90">
              {label}
              {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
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
Checkbox.displayName = 'Checkbox'

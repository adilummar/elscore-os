'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
  placeholder?: string
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, helperText, required, placeholder, children, id, ...props }, ref) => {
    const generatedId = React.useId()
    const selectId = id ?? generatedId

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-semibold text-text-muted tracking-wider uppercase flex items-center gap-1 select-none"
          >
            {label}
            {required && <span className="text-error" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative flex items-center w-full">
          <select
            id={selectId}
            ref={ref}
            className={cn(
              'w-full py-2.5 pl-3.5 pr-10 bg-surface-3 border border-border-color rounded-lg text-sm text-text transition-all duration-150 outline-none select-none appearance-none cursor-pointer',
              'focus:border-accent focus:ring-2 focus:ring-accent-ring',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-2',
              error && 'border-error/50 focus:border-error focus:ring-error-subtle',
              className
            )}
            required={required}
            {...props}
          >
            {placeholder && (
              // Use value="" with disabled+hidden to create a placeholder option.
              // React does NOT support the `selected` prop on <option>; use defaultValue/value on <select> instead.
              <option value="" disabled hidden>
                {placeholder}
              </option>
            )}
            {children}
          </select>

          {/* Custom Arrow */}
          <div className="absolute right-3.5 pointer-events-none text-text-subtle flex items-center">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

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
Select.displayName = 'Select'

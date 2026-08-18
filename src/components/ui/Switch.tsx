'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, error, id, checked, defaultChecked, onChange, disabled, ...props }, ref) => {
    const generatedId = React.useId()
    const switchId = id ?? generatedId

    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={switchId}
          className="inline-flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="relative flex items-center">
            <input
              id={switchId}
              ref={ref}
              type="checkbox"
              className="sr-only peer"
              checked={checked}
              defaultChecked={defaultChecked}
              onChange={onChange}
              disabled={disabled}
              {...props}
            />
            {/* Track */}
            <div
              className={cn(
                'w-9 h-5 bg-surface-3 border border-border-color rounded-full transition-all duration-200 ease-in-out',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
                'peer-checked:bg-accent peer-checked:border-accent',
                disabled && 'opacity-50 cursor-not-allowed',
                className
              )}
            >
              {/* Thumb */}
              <div
                className={cn(
                  'h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out transform translate-x-0.5 mt-[1px]',
                  'peer-checked:translate-x-4.5',
                  'light:bg-white dark:bg-text'
                )}
              />
            </div>
          </div>

          {label && (
            <span className="text-sm font-medium text-text select-none group-hover:text-text/90">
              {label}
            </span>
          )}
        </label>

        {error && (
          <p className="text-xs text-error font-medium pl-12" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }
)
Switch.displayName = 'Switch'

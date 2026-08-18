import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  isIconOnly?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      isIconOnly = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          // Base transition & display rules (Accessibility target min: 44px on mobile via responsive controls or min-h-11)
          'inline-flex items-center justify-center font-medium select-none text-center outline-none transition-all duration-200 active:scale-[0.95]',
          'focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:outline-none',
          'disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100',
          
          // Border Radius (Pill shaped)
          'rounded-pill',

          // Typography settings
          'tracking-wide',

          // Variants configurations
          variant === 'primary' && [
            'bg-accent text-white hover:bg-accent-hover active:bg-accent-hover shadow-sm hover:shadow-md'
          ],
          variant === 'secondary' && [
            'bg-surface-2 text-text hover:bg-surface-3 active:bg-surface-3'
          ],
          variant === 'outline' && [
            'bg-transparent text-text border border-border-color hover:bg-surface-2 active:bg-surface-2'
          ],
          variant === 'ghost' && [
            'bg-transparent text-text hover:bg-surface-2 active:bg-surface-2'
          ],
          variant === 'danger' && [
            'bg-error text-white hover:opacity-90 active:opacity-90 shadow-sm'
          ],

          // Sizes: paddings / heights
          !isIconOnly && [
            size === 'sm' && 'px-3.5 py-1.5 text-xs min-h-[32px]',
            size === 'md' && 'px-5 py-2.5 text-sm min-h-[44px]', // meets the 44px min accessibility touch target
            size === 'lg' && 'px-7 py-3 text-base min-h-[52px]'
          ],

          // Icon-only square proportions
          isIconOnly && [
            size === 'sm' && 'p-1.5 h-8 w-8 min-w-[32px]',
            size === 'md' && 'p-2.5 h-11 w-11 min-w-[44px]', // meets the 44px min accessibility touch target
            size === 'lg' && 'p-3.5 h-13 w-13 min-w-[52px]'
          ],

          className
        )}
        {...props}
      >
        {isLoading ? (
          <svg
            className={cn(
              'animate-spin h-4.5 w-4.5 text-current',
              !isIconOnly && 'mr-2'
            )}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : null}
        
        {/* Render children safely */}
        <span className="inline-flex items-center gap-1.5">
          {!isLoading || isIconOnly ? children : null}
        </span>
      </button>
    )
  }
)

Button.displayName = 'Button'

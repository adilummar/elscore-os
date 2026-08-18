'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface TooltipProps {
  content: string
  children: React.ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
}

export function Tooltip({ content, children, position = 'top', className }: TooltipProps) {
  const [isVisible, setIsVisible] = React.useState(false)

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={cn(
            // Base layout and animation
            'absolute z-50 px-2 py-1 text-xs font-medium text-white bg-neutral-900 border border-neutral-800 rounded shadow-md whitespace-nowrap pointer-events-none select-none animate-fade-in',
            'light:bg-neutral-800 dark:border-border-color dark:bg-surface-3',
            
            // Positioning coordinates
            position === 'top' && 'bottom-full left-1/2 transform -translate-x-1/2 -translate-y-2 mb-1.5',
            position === 'bottom' && 'top-full left-1/2 transform -translate-x-1/2 translate-y-2 mt-1.5',
            position === 'left' && 'right-full top-1/2 transform -translate-y-1/2 -translate-x-2 mr-1.5',
            position === 'right' && 'left-full top-1/2 transform -translate-y-1/2 translate-x-2 ml-1.5',
            
            className
          )}
        >
          {content}
          
          {/* Subtle tooltip arrow */}
          <div
            className={cn(
              'absolute h-1.5 w-1.5 rotate-45 bg-neutral-900 border-neutral-800 border-t border-l pointer-events-none',
              'light:bg-neutral-800 dark:bg-surface-3 dark:border-border-color',
              
              position === 'top' && 'bottom-[-4px] left-1/2 transform -translate-x-1/2 border-t-0 border-l-0 border-r border-b',
              position === 'bottom' && 'top-[-4px] left-1/2 transform -translate-x-1/2',
              position === 'left' && 'right-[-4px] top-1/2 transform -translate-y-1/2 border-t-0 border-l-0 border-r border-b',
              position === 'right' && 'left-[-4px] top-1/2 transform -translate-y-1/2'
            )}
          />
        </div>
      )}
    </div>
  )
}

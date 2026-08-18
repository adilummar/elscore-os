'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt: string
  initials: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Avatar({ className, src, alt, initials, size = 'md', ...props }: AvatarProps) {
  const [hasError, setHasError] = React.useState(false)

  return (
    <div
      className={cn(
        'relative flex items-center justify-center rounded-full overflow-hidden select-none bg-accent-subtle border border-accent-ring text-accent font-bold uppercase shrink-0',
        size === 'sm' && 'h-8 w-8 text-xs',
        size === 'md' && 'h-10 w-10 text-sm',
        size === 'lg' && 'h-14 w-14 text-lg',
        size === 'xl' && 'h-20 w-20 text-2xl',
        className
      )}
      {...props}
    >
      {src && !hasError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  )
}

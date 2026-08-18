import * as React from 'react'
import { cn } from '@/lib/utils'

// Explicit type alias avoids @typescript-eslint/no-empty-object-type
export type CardProps = React.HTMLAttributes<HTMLDivElement>

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-surface shadow-md overflow-hidden flex flex-col',
        className
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('p-8 flex flex-col gap-2', className)}
      {...props}
    />
  )
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-xl font-bold text-text tracking-tight m-0', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-[15px] text-text-muted m-0', className)}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('px-8 pb-8 flex-1 text-[15px] text-text', className)}
      {...props}
    />
  )
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('px-8 py-5 bg-surface border-t border-border-color/30 flex items-center justify-end gap-3', className)}
      {...props}
    />
  )
}

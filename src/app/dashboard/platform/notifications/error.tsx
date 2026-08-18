'use client'

import * as React from 'react'
import { AlertCircle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function ErrorNotifications({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error('[ErrorNotifications] Route crash:', error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center text-center p-12 border border-border-color rounded-xl bg-surface select-none max-w-lg mx-auto mt-12 shadow-sm">
      <div className="h-12 w-12 rounded-lg bg-error/12 text-error flex items-center justify-center mb-4 shadow-sm shrink-0">
        <AlertCircle size={24} />
      </div>
      <h3 className="text-base font-bold text-text mb-1.5 tracking-tight">
        Failed to load notifications
      </h3>
      <p className="text-sm text-text-muted max-w-sm mb-6 leading-normal select-text">
        {error.message || 'An unexpected error occurred while fetching your inbox. Please try again.'}
      </p>
      <Button variant="primary" onClick={reset} className="gap-2">
        <RotateCcw size={16} />
        <span>Try Again</span>
      </Button>
    </div>
  )
}

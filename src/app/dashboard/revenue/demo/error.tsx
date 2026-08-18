'use client'

import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function DemoError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-12 h-12 rounded-xl bg-error/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-error" />
      </div>
      <div>
        <p className="text-sm font-semibold text-text">Demo Management Unavailable</p>
        <p className="text-xs text-text-muted mt-1 max-w-xs">{error.message || 'An unexpected error occurred while loading the demo workspace.'}</p>
      </div>
      <Button variant="outline" size="sm" onClick={reset} className="cursor-pointer">
        Try Again
      </Button>
    </div>
  )
}

'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// ── Types ────────────────────────────────────────────────────────────────────

export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastItem {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  action?: ToastAction
  duration?: number   // ms — 0 means no auto-dismiss
  isLoading?: boolean
}

export type ToastInput = Omit<ToastItem, 'id'>

// ── Context ──────────────────────────────────────────────────────────────────

interface ToastContextValue {
  toast: (input: ToastInput) => string
  dismiss: (id: string) => void
  success: (title: string, description?: string, action?: ToastAction) => string
  error: (title: string, description?: string, action?: ToastAction) => string
  warning: (title: string, description?: string, action?: ToastAction) => string
  info: (title: string, description?: string, action?: ToastAction) => string
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

// ── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = React.useCallback((input: ToastInput): string => {
    const id = crypto.randomUUID()
    const duration = input.duration ?? 5000
    setToasts(prev => [...prev, { ...input, id }])

    if (duration > 0 && !input.isLoading) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, duration)
    }

    return id
  }, [])

  const success = React.useCallback(
    (title: string, description?: string, action?: ToastAction) =>
      toast({ variant: 'success', title, description, action }),
    [toast]
  )

  const error = React.useCallback(
    (title: string, description?: string, action?: ToastAction) =>
      toast({ variant: 'error', title, description, action, duration: 8000 }),
    [toast]
  )

  const warning = React.useCallback(
    (title: string, description?: string, action?: ToastAction) =>
      toast({ variant: 'warning', title, description, action }),
    [toast]
  )

  const info = React.useCallback(
    (title: string, description?: string, action?: ToastAction) =>
      toast({ variant: 'info', title, description, action }),
    [toast]
  )

  const value: ToastContextValue = React.useMemo(
    () => ({ toast, dismiss, success, error, warning, info }),
    [toast, dismiss, success, error, warning, info]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted && createPortal(
        <ToastContainer toasts={toasts} onDismiss={dismiss} />,
        document.body
      )}
    </ToastContext.Provider>
  )
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>.')
  }
  return ctx
}

// ── Toast Container ───────────────────────────────────────────────────────────

function ToastContainer({
  toasts,
  onDismiss
}: {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}) {
  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none"
    >
      {toasts.map(t => (
        <ToastCard key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

// ── Individual Toast Card ─────────────────────────────────────────────────────

const VARIANT_CONFIG: Record<
  ToastVariant,
  { icon: React.ElementType; classes: string; iconClass: string }
> = {
  success: {
    icon: CheckCircle2,
    classes: 'bg-surface border-success/30 text-text shadow-lg shadow-success/5',
    iconClass: 'text-success'
  },
  error: {
    icon: AlertCircle,
    classes: 'bg-surface border-error/30 text-text shadow-lg shadow-error/5',
    iconClass: 'text-error'
  },
  warning: {
    icon: AlertTriangle,
    classes: 'bg-surface border-warning/30 text-text shadow-lg shadow-warning/5',
    iconClass: 'text-warning'
  },
  info: {
    icon: Info,
    classes: 'bg-surface border-accent/30 text-text shadow-lg shadow-accent/5',
    iconClass: 'text-accent'
  }
}

function ToastCard({
  toast,
  onDismiss
}: {
  toast: ToastItem
  onDismiss: (id: string) => void
}) {
  const config = VARIANT_CONFIG[toast.variant]
  const Icon = config.icon

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto w-full flex items-start gap-3 p-4 rounded-xl border',
        'animate-slide-in-right transition-all duration-200',
        config.classes
      )}
    >
      {/* Icon */}
      <Icon size={18} className={cn('shrink-0 mt-0.5', config.iconClass)} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text leading-tight m-0">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-text-muted mt-0.5 leading-relaxed m-0">{toast.description}</p>
        )}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.onClick()
              onDismiss(toast.id)
            }}
            className="mt-1.5 text-xs font-bold text-accent hover:underline cursor-pointer bg-transparent border-none p-0"
          >
            {toast.action.label}
          </button>
        )}
      </div>

      {/* Dismiss */}
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 p-1 rounded-md text-text-muted hover:text-text hover:bg-surface-3 transition-colors cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  )
}

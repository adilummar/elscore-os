'use client'

import * as React from 'react'
import { AlertTriangle, AlertCircle } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'
import { cn } from '@/lib/utils'

export interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'primary'
  isLoading?: boolean
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  isLoading = false
}: ConfirmDialogProps) {
  // Derive submitting state directly from the prop — no effect needed.
  // This removes the setState-in-effect pattern while keeping the same behaviour.
  const [localLoading, setLocalLoading] = React.useState(false)
  const isSubmitting = isLoading || localLoading

  const handleConfirm = async () => {
    setLocalLoading(true)
    try {
      await onConfirm()
    } finally {
      setLocalLoading(false)
    }
  }

  const footerMarkup = (
    <>
      <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
        {cancelLabel}
      </Button>
      <Button
        variant={variant === 'danger' ? 'danger' : 'primary'}
        size="sm"
        onClick={handleConfirm}
        isLoading={isSubmitting}
      >
        {confirmLabel}
      </Button>
    </>
  )

  const Icon = variant === 'danger' ? AlertCircle : AlertTriangle

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      closeOnBackdropClick={!isSubmitting}
      footer={footerMarkup}
    >
      <div className="flex gap-4 items-start select-text">
        <div
          className={cn(
            'h-10 w-10 rounded-lg flex items-center justify-center shrink-0 shadow-sm',
            variant === 'danger' ? 'bg-error/12 text-error' : 'bg-warning/12 text-warning'
          )}
        >
          <Icon size={20} />
        </div>

        <p className="text-sm text-text-muted leading-relaxed m-0 mt-1 select-text">
          {description}
        </p>
      </div>
    </Modal>
  )
}

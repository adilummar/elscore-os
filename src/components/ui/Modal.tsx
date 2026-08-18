'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  closeOnBackdropClick?: boolean
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdropClick = true
}: ModalProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setMounted(true)
    })
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleEscape)
    }
    
    return () => {
      cancelAnimationFrame(handle)
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen || !mounted) return null

  const modalMarkup = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-200"
        onClick={closeOnBackdropClick ? onClose : undefined}
      />
      
      {/* Container */}
      <div
        className={cn(
          'relative w-full bg-surface border border-border-color shadow-lg rounded-xl overflow-hidden flex flex-col max-h-[85vh] animate-scale-up z-10',
          size === 'sm' && 'max-w-sm',
          size === 'md' && 'max-w-md',
          size === 'lg' && 'max-w-lg',
          size === 'xl' && 'max-w-2xl'
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border-color">
          <div className="flex flex-col gap-1">
            <h2 id="modal-title" className="text-lg font-bold text-text m-0">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-text-muted m-0">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-1 rounded-full text-text-muted hover:text-text hover:bg-surface-3 transition-colors h-8 w-8 min-w-8 flex items-center justify-center"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto text-sm text-text flex-1 select-text">
          {children}
        </div>

        {/* Footer */}
        {footer ? (
          <div className="px-6 py-4 bg-surface-2 border-t border-border-color flex items-center justify-end gap-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )

  return createPortal(modalMarkup, document.body)
}

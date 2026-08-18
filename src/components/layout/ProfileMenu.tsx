'use client'

import * as React from 'react'
import Link from 'next/link'
import { User, Settings, LogOut, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { logoutAction } from '@/app/login/logout-action'
import { Avatar } from '@/components/ui/Avatar'

export interface ProfileMenuProps {
  email: string
}

export function ProfileMenu({ email }: ProfileMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  const initials = email.slice(0, 2).toUpperCase()

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction()
    })
  }

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-3 transition-colors text-text outline-none cursor-pointer focus:ring-2 focus:ring-accent-ring"
      >
        <Avatar initials={initials} alt="User Avatar" size="sm" className="h-7 w-7 text-[10px]" />
        <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate select-none text-text-muted">
          {email}
        </span>
        <ChevronDown size={14} className="text-text-subtle hidden sm:inline shrink-0" />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 mt-2 w-48 bg-surface border border-border-color rounded-xl shadow-lg z-50 py-1.5 flex flex-col animate-scale-up">
            {/* Header info */}
            <div className="px-4 py-2 border-b border-border-color/50 mb-1 flex flex-col gap-0.5 select-text">
              <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">
                Active Account
              </span>
              <span className="text-xs font-semibold text-text truncate select-text">
                {email}
              </span>
            </div>

            {/* Menu Links — use Link for client-side navigation */}
            <Link
              href="/dashboard/profile/settings"
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-xs font-semibold text-text-muted',
                'hover:text-text hover:bg-surface-2 transition-colors select-none no-underline'
              )}
            >
              <User size={14} />
              <span>Profile Settings</span>
            </Link>

            <Link
              href="/dashboard/revenue/settings"
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-xs font-semibold text-text-muted',
                'hover:text-text hover:bg-surface-2 transition-colors select-none no-underline'
              )}
            >
              <Settings size={14} />
              <span>System Settings</span>
            </Link>

            <div className="h-[1px] bg-border-color/50 my-1.5" />

            {/* Logout button */}
            <button
              onClick={handleLogout}
              disabled={isPending}
              className="flex items-center gap-2 w-full text-left px-4 py-2 text-xs font-semibold text-error hover:bg-error/10 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <LogOut size={14} />
              <span>{isPending ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}

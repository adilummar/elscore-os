'use client'

import * as React from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { SidebarNav } from '@/app/dashboard/SidebarNav'
import { cn } from '@/lib/utils'

export interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  badge?: string
}

export interface NavGroup {
  groupName?: string
  items: NavItem[]
}

export interface SidebarProps {
  email: string
  navGroups: NavGroup[]
  isCollapsed: boolean
  onToggleCollapse: () => void
  isOpenMobile: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  email,
  navGroups,
  isCollapsed,
  onToggleCollapse,
  isOpenMobile,
  onCloseMobile
}: SidebarProps) {
  const initials = email.slice(0, 2).toUpperCase()

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 md:hidden animate-fade-in"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          'bg-surface border-r border-border-color flex flex-col h-full z-40 transition-all duration-200 select-none shrink-0',
          
          // Desktop widths
          isCollapsed ? 'w-16' : 'w-56',
          'hidden md:flex',
          
          // Mobile overlay drawer
          isOpenMobile && 'fixed top-0 bottom-0 left-0 w-56 flex z-40 animate-slide-in-right'
        )}
      >
        {/* Sidebar Header: Logo wordmark */}
        <div
          className={cn(
            'h-14 border-b border-border-color/50 flex items-center px-4 justify-between gap-2 bg-surface',
            isCollapsed && 'justify-center px-2'
          )}
        >
          {!isCollapsed && <Logo variant="compact" />}
          {isCollapsed && (
            <span className="text-xs font-black text-accent tracking-tighter select-none font-sans">
              ES
            </span>
          )}
          
          {/* Collapse handler */}
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex h-6 w-6 rounded-md hover:bg-surface-3 items-center justify-center text-text-subtle hover:text-text transition-colors cursor-pointer border border-border-color"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-5">
          {isCollapsed ? (
            <nav className="flex flex-col items-center gap-2 px-2">
              {navGroups.flatMap(group => group.items).map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="p-2.5 rounded-full text-text-muted hover:text-text hover:bg-surface-2 transition-colors relative group shrink-0"
                  title={item.label}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {item.badge && (
                    <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-accent" />
                  )}
                  {/* Tooltip on hover */}
                  <span className="absolute left-full ml-2 px-2 py-1 text-[10px] font-semibold text-white bg-neutral-900 border border-neutral-800 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-sm">
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>
          ) : (
            <SidebarNav groups={navGroups} />
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-border-color/50 flex flex-col gap-2">
          <div className={cn('flex items-center gap-3 px-1.5 py-1', isCollapsed && 'justify-center px-0')}>
            <div className="h-7 w-7 rounded-full bg-accent-subtle border border-accent-ring flex items-center justify-center text-[10px] font-bold text-accent shrink-0 select-none">
              {initials}
            </div>
            
            {!isCollapsed && (
              <div className="overflow-hidden leading-normal flex flex-col">
                <span className="text-[11px] font-bold text-text truncate max-w-[130px]">
                  {email}
                </span>
                <span className="text-[10px] text-text-subtle font-semibold uppercase tracking-wider">
                  Operator
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}

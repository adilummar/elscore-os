'use client'

import * as React from 'react'
import { Sidebar, type NavGroup } from './Sidebar'
import { Topbar } from './Topbar'
import { ToastProvider } from '@/components/ui/Toast'

export interface AppShellProps {
  email: string
  navGroups: NavGroup[]
  children: React.ReactNode
  employeeDepartments?: { department_id: string; name: string }[]
  activeDepartmentId?: string | null
  employeeRoles?: string[]
  activeRoleName?: string | null
}

export function AppShell({ 
  email, 
  navGroups, 
  children, 
  employeeDepartments = [], 
  activeDepartmentId,
  employeeRoles = [],
  activeRoleName
}: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const [isOpenMobile, setIsOpenMobile] = React.useState(false)

  // Read persisted sidebar preference on mount.
  React.useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed')
    if (saved !== null) {
      const nextCollapsed = saved === 'true'
      const handle = requestAnimationFrame(() => {
        setIsCollapsed(nextCollapsed)
      })
      return () => cancelAnimationFrame(handle)
    }
  }, [])

  const handleToggleCollapse = () => {
    const next = !isCollapsed
    setIsCollapsed(next)
    try {
      localStorage.setItem('sidebar-collapsed', String(next))
    } catch {
      // localStorage may be unavailable in private browsing — ignore silently.
    }
  }

  return (
    <ToastProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-bg font-sans select-none text-text">

        {/* 1. Sidebar (Responsive Desktop & Mobile overlay) */}
        <Sidebar
          email={email}
          navGroups={navGroups}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
          isOpenMobile={isOpenMobile}
          onCloseMobile={() => setIsOpenMobile(false)}
        />

        {/* 2. Right Side Content */}
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">

          {/* Topbar */}
          <Topbar
            email={email}
            onMenuClick={() => setIsOpenMobile(true)}
            employeeDepartments={employeeDepartments}
            activeDepartmentId={activeDepartmentId}
            employeeRoles={employeeRoles}
            activeRoleName={activeRoleName}
          />

          {/* Content View */}
          <main className="flex-1 overflow-y-auto bg-bg p-6 select-text">
            <div className="max-w-6xl mx-auto flex flex-col gap-6">
              {children}
            </div>
          </main>

        </div>

      </div>
    </ToastProvider>
  )
}

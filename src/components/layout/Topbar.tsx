'use client'

import * as React from 'react'
import { Menu, Search, Building2, ShieldCheck, ChevronDown, Check } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb'
import { NotificationsMenu } from './NotificationsMenu'
import { ThemeToggle } from './ThemeToggle'
import { ProfileMenu } from './ProfileMenu'
import { setActiveDepartmentAction, setActiveRoleAction } from '@/app/dashboard/actions'

export interface TopbarProps {
  email: string
  onMenuClick?: () => void
  employeeDepartments?: { department_id: string; name: string }[]
  activeDepartmentId?: string | null
  employeeRoles?: string[]
  activeRoleName?: string | null
}

export function Topbar({ 
  email, 
  onMenuClick, 
  employeeDepartments = [], 
  activeDepartmentId,
  employeeRoles = [],
  activeRoleName
}: TopbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [deptDropdownOpen, setDeptDropdownOpen] = React.useState(false)
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false)
  const [isSwitching, setIsSwitching] = React.useState(false)
  const deptRef = React.useRef<HTMLDivElement>(null)
  const roleRef = React.useRef<HTMLDivElement>(null)

  // Close dropdowns on outside click
  React.useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (deptRef.current && !deptRef.current.contains(e.target as Node)) {
        setDeptDropdownOpen(false)
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleDropdownOpen(false)
      }
    }
    if (deptDropdownOpen || roleDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick)
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [deptDropdownOpen, roleDropdownOpen])

  const activeDept = employeeDepartments.find(d => d.department_id === activeDepartmentId)
    || employeeDepartments[0]
    || null

  const handleSwitchDepartment = async (deptId: string) => {
    setIsSwitching(true)
    setDeptDropdownOpen(false)
    try {
      await setActiveDepartmentAction(deptId)
      router.refresh()
    } finally {
      setIsSwitching(false)
    }
  }

  const handleSwitchRole = async (roleName: string) => {
    setIsSwitching(true)
    setRoleDropdownOpen(false)
    try {
      await setActiveRoleAction(roleName)
      router.refresh()
    } finally {
      setIsSwitching(false)
    }
  }

  // Auto-generate breadcrumbs from URL segments
  const breadcrumbs = React.useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)
    
    const items: BreadcrumbItem[] = segments.map((seg, idx) => {
      const href = '/' + segments.slice(0, idx + 1).join('/')
      
      let label = seg.charAt(0).toUpperCase() + seg.slice(1)
      if (seg.toLowerCase() === 'revenue') label = 'Revenue Engine'
      else if (seg.toLowerCase() === 'academic') label = 'Academic OS'
      else if (seg.toLowerCase() === 'dashboard' && idx === 0) label = 'System OS'
      else if (seg.toLowerCase() === 'leads') label = 'Leads Management'
      
      return { label, href }
    })

    return [{ label: 'El Score OS', href: '/dashboard' }, ...items]
  }, [pathname])

  return (
    <header className="h-14 border-b border-border-color/50 bg-surface px-4 flex items-center justify-between gap-4 select-none shrink-0 z-20 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
      
      {/* Breadcrumb + Mobile Menu trigger */}
      <div className="flex items-center gap-3 overflow-hidden">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-1.5 rounded-lg hover:bg-surface-3 transition-colors text-text-muted hover:text-text cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu size={18} />
          </button>
        )}
        <Breadcrumb items={breadcrumbs} className="hidden sm:block" />
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-1.5 ml-auto">

        {/* Department Switcher — only visible if employee has multiple departments */}
        {employeeDepartments.length > 1 && activeDept && (
          <div className="relative" ref={deptRef}>
            <button
              onClick={() => setDeptDropdownOpen(prev => !prev)}
              disabled={isSwitching}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-2 border border-border-color text-xs font-medium text-text-muted hover:text-text hover:border-accent/50 transition-all cursor-pointer"
              aria-label="Switch department"
            >
              <Building2 size={13} className="text-accent shrink-0" />
              <span className="hidden sm:block max-w-[120px] truncate">{activeDept.name}</span>
              <ChevronDown size={12} className={`transition-transform duration-150 ${deptDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {deptDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-52 bg-surface border border-border-color rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                <div className="px-3 pt-2.5 pb-1.5">
                  <p className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">Switch Department</p>
                </div>
                <div className="flex flex-col py-1">
                  {employeeDepartments.map(dept => {
                    const isActive = dept.department_id === (activeDepartmentId || employeeDepartments[0]?.department_id)
                    return (
                      <button
                        key={dept.department_id}
                        onClick={() => handleSwitchDepartment(dept.department_id)}
                        className={`flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'text-accent bg-accent/8 font-semibold'
                            : 'text-text-muted hover:text-text hover:bg-surface-2'
                        }`}
                      >
                        <span>{dept.name}</span>
                        {isActive && <Check size={13} className="text-accent shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Role Switcher — only visible if employee has multiple roles */}
        {employeeRoles.length > 1 && (
          <div className="relative" ref={roleRef}>
            <button
              onClick={() => setRoleDropdownOpen(prev => !prev)}
              disabled={isSwitching}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-2 border border-border-color text-xs font-medium text-text-muted hover:text-text hover:border-accent/50 transition-all cursor-pointer"
              aria-label="Switch role"
            >
              <ShieldCheck size={13} className="text-accent shrink-0" />
              <span className="hidden sm:block max-w-[120px] truncate">{activeRoleName || employeeRoles[0]}</span>
              <ChevronDown size={12} className={`transition-transform duration-150 ${roleDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-52 bg-surface border border-border-color rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                <div className="px-3 pt-2.5 pb-1.5">
                  <p className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">Switch Role</p>
                </div>
                <div className="flex flex-col py-1">
                  {employeeRoles.map(roleName => {
                    const isActive = roleName === (activeRoleName || employeeRoles[0])
                    return (
                      <button
                        key={roleName}
                        onClick={() => handleSwitchRole(roleName)}
                        className={`flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'text-accent bg-accent/8 font-semibold'
                            : 'text-text-muted hover:text-text hover:bg-surface-2'
                        }`}
                      >
                        <span>{roleName}</span>
                        {isActive && <Check size={13} className="text-accent shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search dashboard..."
            className="w-48 py-1.5 pl-9 pr-4 bg-surface border border-border-color shadow-sm rounded-full text-xs text-text placeholder:text-text-subtle outline-none transition-all focus:w-60 focus:border-border-hover focus:shadow-md"
          />
          <Search size={14} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-text-subtle" />
        </div>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* Notifications widget */}
        <NotificationsMenu />

        {/* Divider */}
        <div className="w-[1px] h-6 bg-border-color/50 mx-1.5" />

        {/* Profile menu */}
        <ProfileMenu email={email} />

      </div>

    </header>
  )
}

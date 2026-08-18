'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, ChevronRight } from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  badge?: string
}

interface NavGroup {
  groupName?: string
  items: NavItem[]
}

interface SidebarNavProps {
  groups: NavGroup[]
}

export function SidebarNav({ groups }: SidebarNavProps) {
  return (
    <div className="flex flex-col gap-6 w-full select-none">
      {groups.map((group, groupIdx) => (
        <SidebarNavGroup key={groupIdx} group={group} />
      ))}
    </div>
  )
}

function SidebarNavGroup({ group }: { group: NavGroup }) {
  const pathname = usePathname()
  
  const isAnyItemActive = group.items.some(item => 
    pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
  )

  const [isOpen, setIsOpen] = React.useState(true)

  React.useEffect(() => {
    if (isAnyItemActive) {
      setIsOpen(true)
    }
  }, [isAnyItemActive])

  return (
    <div className="flex flex-col gap-1.5 px-3">
      {group.groupName && (
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full text-left cursor-pointer group/header hover:bg-surface-2 px-3 py-1.5 rounded-md -mx-3 transition-colors mb-0.5 outline-none"
        >
          <span className="text-xs font-bold text-text-subtle uppercase tracking-wider select-none">
            {group.groupName}
          </span>
          <span className="text-text-subtle group-hover/header:text-text transition-colors">
            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        </button>
      )}
      {(!group.groupName || isOpen) && (
        <nav className="flex flex-col gap-0.5">
          {group.items.map(item => (
            <SidebarNavItem key={item.href} item={item} />
          ))}
        </nav>
      )}
    </div>
  )
}

function SidebarNavItem({ item }: { item: NavItem }) {
  const pathname = usePathname()

  // Highlight if exact match, or if sub-path matches (e.g. /dashboard/revenue/leads under /dashboard/revenue)
  const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))

  return (
    <Link
      href={item.href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 16px',
        borderRadius: 'var(--radius-pill)',
        color: isActive ? 'var(--color-text)' : 'var(--color-text-muted)',
        background: isActive ? 'var(--color-surface-2)' : 'transparent',
        textDecoration: 'none',
        fontSize: '13px',
        fontWeight: isActive ? 700 : 500,
        transition: 'all 0.2s ease',
        position: 'relative',
      }}
      onMouseEnter={e => {
        if (!isActive) {
          e.currentTarget.style.background = 'var(--color-surface-2)'
          e.currentTarget.style.color = 'var(--color-text)'
        }
      }}
      onMouseLeave={e => {
        if (!isActive) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = 'var(--color-text-muted)'
        }
      }}
    >
      <span style={{ flexShrink: 0, color: isActive ? 'var(--color-text)' : 'inherit' }}>
        {item.icon}
      </span>
      <span style={{ flex: 1 }}>{item.label}</span>
      {item.badge && (
        <span
          style={{
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: isActive ? 'var(--color-bg)' : 'var(--color-text-subtle)',
            background: isActive ? 'var(--color-text)' : 'var(--color-surface-3)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-pill)',
          }}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

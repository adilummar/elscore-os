'use client'

import * as React from 'react'
import Link from 'next/link'
import { Link2, ArrowRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import type { UserRole, QuickLinkItem } from './DashboardState'

export interface QuickLinksProps {
  permissionsMap?: Record<string, boolean>
}

const ALL_QUICK_LINKS: QuickLinkItem[] = [
  { label: 'Business Calendar Overview', href: '/dashboard/platform/calendar', module: 'Platform', permissionRequired: undefined },
  { label: 'Sales Workspace', href: '/dashboard/revenue/sales', module: 'Revenue Engine', permissionRequired: 'revenue.view' },
  { label: 'Academic OS Dashboard', href: '/dashboard/academic', module: 'Academic OS', permissionRequired: 'academic.view' },
  { label: 'Demos Registry Board', href: '/dashboard/revenue/demo', module: 'Revenue Engine', permissionRequired: 'revenue.view' },
  { label: 'Admissions Candidates List', href: '/dashboard/revenue/admissions', module: 'Revenue Engine', permissionRequired: 'revenue.view' },
  { label: 'Tutors Directory List', href: '/dashboard/academic/tutors', module: 'Academic OS', permissionRequired: 'academic.view' },
  { label: 'Classes Schedules Registry', href: '/dashboard/academic/classes', module: 'Academic OS', permissionRequired: 'academic.view' },
  { label: 'Student Enrollment Records', href: '/dashboard/academic/students', module: 'Academic OS', permissionRequired: 'academic.view' },
  { label: 'Invoices & Payments List', href: '/dashboard/revenue/payments', module: 'Revenue Engine', permissionRequired: 'revenue.view' },
  { label: 'Attendance Audits Registry', href: '/dashboard/academic/attendance', module: 'Academic OS', permissionRequired: 'academic.view' },
  { label: 'Staff Reports and Matrices', href: '/dashboard/academic/reports', module: 'Academic OS', permissionRequired: 'academic.view' }
]

export function QuickLinks({ permissionsMap = {} }: QuickLinksProps) {
  const links = React.useMemo<QuickLinkItem[]>(() => {
    const matched = ALL_QUICK_LINKS.filter(link => {
      if (!link.permissionRequired) return true
      return !!permissionsMap[link.permissionRequired]
    })
    return matched.slice(0, 3) // Return top 3 matching links to keep widget sizing uniform
  }, [permissionsMap])

  return (
    <Card className="h-full select-none">
      <CardHeader className="pb-3 border-b border-border-color/50">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Link2 size={16} className="text-accent" />
          <span>Quick Module Links</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-4 flex flex-col gap-3 justify-center h-[calc(100%-60px)] select-text">
        {links.length === 0 ? (
          <div className="text-xs text-text-subtle text-center py-4 font-semibold">
            No quick links available for your active permissions
          </div>
        ) : (
          links.map((link, idx) => (
            <Link
              key={idx}
              href={link.href}
              className="flex items-center justify-between p-3 bg-surface-2 border border-border-color/60 hover:border-border-color hover:bg-surface-3 rounded-lg transition-all duration-150 select-text no-underline text-xs text-text font-bold"
            >
              <div className="flex flex-col gap-0.5 select-text">
                <span className="select-text truncate max-w-[190px]">{link.label}</span>
                <span className="text-[9px] text-text-subtle font-semibold uppercase select-none">{link.module}</span>
              </div>
              <ArrowRight size={14} className="text-text-subtle group-hover:text-text transition-colors" />
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  )
}


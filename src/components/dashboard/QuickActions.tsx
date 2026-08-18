'use client'

import * as React from 'react'
import Link from 'next/link'
import { Zap, ArrowRight, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { Alert } from '../ui/Alert'
import { EmptyState } from '../ui/EmptyState'
import type { UserRole, WidgetState, QuickActionItem } from './DashboardState'

export interface QuickActionsProps {
  role?: string
  permissionsMap?: Record<string, boolean>
  state: WidgetState
  onRetry: () => void
}

const ALL_QUICK_ACTIONS: QuickActionItem[] = [
  { label: 'Create New Lead Profile', href: '/dashboard/revenue/sales', variant: 'primary', permissionRequired: 'lead.create' },
  { label: 'Log Call Interaction', href: '/dashboard/revenue/sales', variant: 'primary', permissionRequired: 'lead.update' },
  { label: 'Allocate Unassigned Leads', href: '/dashboard/revenue/sales', variant: 'secondary', permissionRequired: 'lead.update' },
  { label: 'View Conversion Stats', href: '/dashboard/revenue/sales', variant: 'outline', permissionRequired: 'revenue.view' },
  { label: 'View MTD Financial Report', href: '/dashboard/revenue/sales', variant: 'primary', permissionRequired: 'revenue.view' },
  { label: 'Manage Employees', href: '/dashboard/org/employees', variant: 'primary', permissionRequired: 'employee.view' },
  { label: 'Workforce Scheduling', href: '/dashboard/org/workforce', variant: 'secondary', permissionRequired: 'attendance.view' },
  { label: 'Pending Approvals Inbox', href: '/dashboard/platform/approvals', variant: 'primary', permissionRequired: 'approval.view' },
  { label: 'Delegation Management', href: '/dashboard/org/delegation', variant: 'secondary', permissionRequired: 'task.acting' },
  { label: 'Task Management Board', href: '/dashboard/org/tasks', variant: 'outline', permissionRequired: 'daily_operations.view' }
]

export function QuickActions({ role, permissionsMap = {}, state, onRetry }: QuickActionsProps) {
  const actions = React.useMemo<QuickActionItem[]>(() => {
    if (state !== 'success') return []

    // 1. CEO quick actions (operational executive actions)
    if (role === 'CEO') {
      return [
        { label: 'View MTD Financial Report', href: '/dashboard/revenue/sales', variant: 'primary' },
        { label: 'Manage Employees', href: '/dashboard/org/employees', variant: 'secondary' },
        { label: 'Task Management Board', href: '/dashboard/org/tasks', variant: 'outline' }
      ]
    }

    // Sales Head & Sales Counsellor quick operations
    if (role === 'Counsellor' || role === 'Sales Head' || role === 'Sales Manager') {
      return [
        { label: 'Log Call Interaction', href: '/dashboard/revenue/sales', variant: 'primary' },
        { label: 'Schedule Follow-up', href: '/dashboard/revenue/sales', variant: 'secondary' },
        { label: 'Book Demo', href: '/dashboard/revenue/sales', variant: 'secondary' },
        { label: 'Register Referral Lead', href: '/dashboard/revenue/sales', variant: 'primary' },
        { label: 'Create Admission', href: '/dashboard/revenue/sales', variant: 'primary' },
        { label: 'Add Personal Task', href: '/dashboard/org/tasks', variant: 'outline' }
      ]
    }

    const matched = ALL_QUICK_ACTIONS.filter(act => {
      if (!act.permissionRequired) return true
      return !!permissionsMap[act.permissionRequired]
    })
    
    return matched.slice(0, 3) // Return top 3 matching actions to keep widget sizing uniform
  }, [role, permissionsMap, state])



  // ── Render States ────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Zap size={16} className="text-accent" />
            <span>Quick Operations</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex flex-col gap-3.5 select-none">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10.5 w-full rounded-md" />
        </CardContent>
      </Card>
    )
  }

  if (state === 'error') {
    return (
      <Card className="h-full border-error/20">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Zap size={16} className="text-error" />
            <span>Quick Operations</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 select-none">
          <Alert variant="danger" title="Operations Error">
            <span>Critical settings config failed to sync quick actions mapping parameters.</span>
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-1.5 text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/30 rounded-md py-1.5 px-3 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Re-sync config</span>
            </button>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (state === 'empty' || actions.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Zap size={16} className="text-accent" />
            <span>Quick Operations</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 pb-6 flex items-center justify-center">
          <EmptyState
            icon={<Zap size={22} />}
            title="No actions configured"
            description="Quick actions panel has no operations mapped to this administrator login profile status."
            className="border-none p-0 max-w-sm"
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full select-none">
      <CardHeader className="pb-3 border-b border-border-color/50">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Zap size={16} className="text-accent" />
          <span>Quick Operations</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-4 flex flex-col gap-3 justify-center h-[calc(100%-60px)]">


        {actions.map((act, index) => {
          const btnClass =
            act.variant === 'primary' ? 'bg-accent hover:bg-accent-hover text-white' :
            act.variant === 'secondary' ? 'bg-surface-3 hover:bg-surface-2 text-text border border-border-color' :
            'bg-transparent hover:bg-surface-2 text-text border border-border-color/60'

          return (
            <Link
              key={index}
              href={act.href}
              className={`flex items-center justify-between text-xs font-semibold py-2.5 px-4 rounded-lg transition-all duration-150 active:scale-[0.98] select-none no-underline ${btnClass}`}
            >
              <span>{act.label}</span>
              <ArrowRight size={14} className="opacity-70 group-hover:opacity-100 transition-opacity" />
            </Link>
          )
        })}
      </CardContent>
    </Card>
  )
}

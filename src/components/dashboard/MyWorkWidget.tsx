'use client'

import * as React from 'react'
import { CheckSquare, Calendar, PhoneCall, Play, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { EmptyState } from '../ui/EmptyState'
import { Alert } from '../ui/Alert'
import { Badge } from '../ui/Badge'
import { Checkbox } from '../ui/Checkbox'
import type { UserRole, WidgetState, WorkItem } from './DashboardState'

export interface MyWorkWidgetProps {
  role?: string
  permissionsMap?: Record<string, boolean>
  state: WidgetState
  onRetry: () => void
}

const ALL_WORK_ITEMS: WorkItem[] = [
  // Lead / Counsellor items (gated by lead.update)
  { id: '1', title: 'Assign 12 Unallocated Facebook Leads', subtitle: 'New facebook/google inquiries pending distribution', type: 'followup', priority: 'high', dueTime: 'Overdue by 2 hours', permissionRequired: 'lead.update' },
  { id: '2', title: 'Call Esha Varma (Facebook Inquiry)', subtitle: 'Parent requested callback to discuss student grade 10 math', type: 'followup', priority: 'high', dueTime: 'Overdue by 15 mins', permissionRequired: 'lead.update' },
  { id: '3', title: 'Log feedback for demo class #DM-9021', subtitle: 'Evaluate student strength and curriculum recommendation', type: 'task', priority: 'low', dueTime: 'Tomorrow', permissionRequired: 'lead.update' },
  { id: '15', title: 'Follow up on Physics Demo trial #DM-9018', subtitle: 'Call parent for feedback and fee structure discussion', type: 'demo', priority: 'medium', dueTime: 'Today, 5:30 PM', permissionRequired: 'lead.update' },
  
  // Academic items (gated by academic.view)
  { id: '4', title: 'Resolve chemistry tutor allocation conflict', subtitle: 'Tutor requested rescheduling IB chemistry syllabus class due to conflict', type: 'action', priority: 'high', dueTime: 'Today, 4:00 PM', permissionRequired: 'academic.view' },
  { id: '5', title: 'Schedule IB Physics class', subtitle: 'Allocate tutor and student credentials to classroom scheduled tomorrow', type: 'demo', priority: 'medium', dueTime: 'Today, 3:30 PM', permissionRequired: 'academic.view' },
  { id: '6', title: 'Approve Grade 8 math curriculum handbook', subtitle: 'Review alignment of syllabus syllabus revisions', type: 'task', priority: 'low', dueTime: 'Next week', permissionRequired: 'academic.view' },

  // Finance/Revenue items (gated by revenue.view)
  { id: '7', title: 'Verify Stripe transaction for invoice #INV-3801', subtitle: 'Reconcile payment status for admission no #AD-810', type: 'action', priority: 'high', dueTime: 'Today, 2:00 PM', permissionRequired: 'revenue.view' },
  { id: '8', title: 'Process refund request for cancelled chemistry demo', subtitle: 'Credit request initiated by parent due to scheduling mismatch', type: 'task', priority: 'medium', dueTime: 'Tomorrow', permissionRequired: 'revenue.view' },
  { id: '9', title: 'Tutor Payout Reconciliation Review', subtitle: 'Verify hourly tutoring payout calculations matches stripe sheets', type: 'action', priority: 'medium', dueTime: 'Tomorrow', permissionRequired: 'revenue.view' },
  
  // HR/Workforce items (gated by attendance.view)
  { id: '10', title: 'Audit tutor attendance logs for June payouts', subtitle: 'Cross reference class completed markers vs payout calculations', type: 'task', priority: 'medium', dueTime: 'Tomorrow', permissionRequired: 'attendance.view' }
]

export function MyWorkWidget({ role, permissionsMap = {}, state, onRetry }: MyWorkWidgetProps) {
  const items = React.useMemo<WorkItem[]>(() => {
    if (state !== 'success') return []

    // 1. CEO / Academic Head work items
    if (role === 'CEO' || role === 'Academic Head') {
      return [
        { id: '10', title: 'Audit tutor attendance logs for June payouts', subtitle: 'Cross reference class completed markers vs payout calculations', type: 'task', priority: 'medium', dueTime: 'Tomorrow' },
        { id: '4', title: 'Resolve chemistry tutor allocation conflict', subtitle: 'Tutor requested rescheduling IB chemistry syllabus class due to conflict', type: 'action', priority: 'high', dueTime: 'Today, 4:00 PM' },
        { id: '6', title: 'Approve Grade 8 math curriculum handbook', subtitle: 'Review alignment of syllabus syllabus revisions', type: 'task', priority: 'low', dueTime: 'Next week' }
      ]
    }

    // 2. Sales Head / Sales Manager work items
    if (role === 'Sales Manager' || role === 'Sales Head') {
      return [
        { id: '1', title: 'Assign 12 Unallocated Facebook Leads', subtitle: 'New facebook/google inquiries pending distribution', type: 'followup', priority: 'high', dueTime: 'Overdue by 2 hours' },
        { id: '4', title: 'Resolve chemistry tutor allocation conflict', subtitle: 'Tutor requested rescheduling IB chemistry syllabus class due to conflict', type: 'action', priority: 'high', dueTime: 'Today, 4:00 PM' },
        { id: '9', title: 'Tutor Payout Reconciliation Review', subtitle: 'Verify hourly tutoring payout calculations matches stripe sheets', type: 'action', priority: 'medium', dueTime: 'Tomorrow' }
      ]
    }

    // 3. Sales Counsellor work items (strictly operational sales tasks, no Profile Settings)
    if (role === 'Counsellor') {
      return [
        { id: '2', title: 'Call Esha Varma (Facebook Inquiry)', subtitle: 'Parent requested callback to discuss student grade 10 math', type: 'followup', priority: 'high', dueTime: 'Overdue by 15 mins' },
        { id: '3', title: 'Log feedback for demo class #DM-9021', subtitle: 'Evaluate student strength and curriculum recommendation', type: 'task', priority: 'low', dueTime: 'Tomorrow' },
        { id: '15', title: 'Follow up on Physics Demo trial #DM-9018', subtitle: 'Call parent for feedback and fee structure discussion', type: 'demo', priority: 'medium', dueTime: 'Today, 5:30 PM' }
      ]
    }

    const matched = ALL_WORK_ITEMS.filter(item => {
      if (!item.permissionRequired) return true
      return !!permissionsMap[item.permissionRequired]
    })

    return matched.slice(0, 3) // Return top 3 matching tasks to keep grid uniform
  }, [role, permissionsMap, state])


  // Track completed items in local state so actions are fully functional
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(new Set())

  const handleToggle = (id: string, checked: boolean) => {
    setCompletedIds(prev => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  // ── Render States ────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckSquare size={16} className="text-accent" />
            <span>My Work Queue</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex flex-col gap-4 select-none">
          <div className="flex gap-3">
            <Skeleton className="h-4 w-4 mt-1 rounded" />
            <div className="flex-1 flex flex-col gap-1.5">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-4 w-4 mt-1 rounded" />
            <div className="flex-1 flex flex-col gap-1.5">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (state === 'error') {
    return (
      <Card className="h-full border-error/20">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckSquare size={16} className="text-error" />
            <span>My Work Queue</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 select-none">
          <Alert variant="danger" title="Inquiries Sync Error">
            <span>Failed to synchronize active work queues due to a database socket connection error.</span>
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-1.5 text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/30 rounded-md py-1.5 px-3 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Retry Sync</span>
            </button>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (state === 'empty' || items.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckSquare size={16} className="text-accent" />
            <span>My Work Queue</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 pb-6 flex items-center justify-center">
          <EmptyState
            icon={<CheckSquare size={22} />}
            title="All tasks completed!"
            description="Your work queue is empty. You have no pending reviews, callbacks, or approvals."
            className="border-none p-0 max-w-sm"
          />
        </CardContent>
      </Card>
    )
  }

  const IconMap = {
    task: CheckSquare,
    followup: PhoneCall,
    demo: Play,
    action: Calendar
  }

  return (
    <Card className="h-full select-none">
      <CardHeader className="pb-3 border-b border-border-color/50 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <CheckSquare size={16} className="text-accent" />
          <span>My Work Queue</span>
        </CardTitle>
        <span className="text-[10px] font-bold text-text-subtle bg-surface-2 border border-border-color px-2 py-0.5 rounded-full select-none">
          {items.length - completedIds.size} remaining
        </span>
      </CardHeader>
      
      <CardContent className="pt-4 flex flex-col gap-3 select-text max-h-[320px] overflow-y-auto">
        {items.map(item => {
          const ItemIcon = IconMap[item.type]
          const isDone = completedIds.has(item.id)
          const priorityVariant =
            item.priority === 'high' ? 'danger' :
            item.priority === 'medium' ? 'warning' : 'neutral'

          return (
            <div
              key={item.id}
              className={`flex items-start gap-3 p-3 bg-surface-2 border rounded-lg transition-all duration-150 ${
                isDone
                  ? 'border-border-color/40 opacity-55 line-through'
                  : 'border-border-color/60 hover:border-border-color hover:bg-surface-3'
              }`}
            >
              <div className="mt-0.5">
                <Checkbox
                  checked={isDone}
                  onChange={e => handleToggle(item.id, e.target.checked)}
                  aria-label={`Mark task completed: ${item.title}`}
                />
              </div>

              <div className="flex-1 flex flex-col gap-0.5 select-text min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-text truncate max-w-[220px]">
                    {item.title}
                  </h4>
                  <Badge variant={priorityVariant} outline className="shrink-0 scale-90">
                    {item.priority}
                  </Badge>
                </div>
                <p className="text-[11px] text-text-muted select-text leading-relaxed truncate max-w-[280px]">
                  {item.subtitle}
                </p>
                <div className="flex items-center gap-1.5 text-[9px] text-text-subtle font-semibold uppercase mt-1 select-none">
                  <ItemIcon size={10} className="shrink-0" />
                  <span>{item.type}</span>
                  <span>•</span>
                  <span>{item.dueTime}</span>
                </div>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

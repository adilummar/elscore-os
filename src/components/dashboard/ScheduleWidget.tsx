'use client'

import * as React from 'react'
import { Calendar, Clock, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { Alert } from '../ui/Alert'
import { EmptyState } from '../ui/EmptyState'
import { Badge } from '../ui/Badge'
import type { UserRole, WidgetState, ScheduleItem } from './DashboardState'

export interface ScheduleWidgetProps {
  permissionsMap?: Record<string, boolean>
  state: WidgetState
  onRetry: () => void
}

const ALL_SCHEDULES: ScheduleItem[] = [
  // Lead/Sales schedules (gated by lead.update)
  { id: '1', title: 'Confirm Physics Demo Class Attendance', subtitle: 'Call parent Esha Varma to verify credentials', time: '3:30 PM', duration: '15 mins', status: 'upcoming', permissionRequired: 'lead.update' },
  { id: '2', title: 'Syllabus Counselling Callback Review', subtitle: 'Parent call to discuss chemistry tutor assignment', time: '5:00 PM', duration: '30 mins', status: 'upcoming', permissionRequired: 'lead.update' },
  { id: '3', title: 'Weekly Leads Allocation Pipeline Review', subtitle: 'Sync with Counsellor team representatives', time: '10:00 AM', duration: '45 mins', status: 'ongoing', permissionRequired: 'lead.update' },

  // Academic schedules (gated by academic.view)
  { id: '4', title: 'Curriculum Chemistry Syllabus Review', subtitle: 'Sync alignment of handbook with Dr. Roy', time: '12:00 PM', duration: '45 mins', status: 'completed', permissionRequired: 'academic.view' },
  { id: '5', title: 'Tutor Absence Resolution Panel', subtitle: 'Settle schedule swaps for IB math classes', time: '3:00 PM', duration: '30 mins', status: 'upcoming', permissionRequired: 'academic.view' },

  // Finance/Revenue schedules (gated by revenue.view)
  { id: '6', title: 'MTD Account Audit Sync', subtitle: 'Verify ledger balance queries with Stripe logs', time: '11:30 AM', duration: '60 mins', status: 'upcoming', permissionRequired: 'revenue.view' },
  { id: '7', title: 'Tuition Refund Board Review', subtitle: 'Evaluate refund requests for cancelled trial blocks', time: '4:30 PM', duration: '30 mins', status: 'upcoming', permissionRequired: 'revenue.view' },
  { id: '8', title: 'Q3 Board Meeting Revisions', subtitle: 'Review target execution with Academic & Sales heads', time: '11:00 AM', duration: '60 mins', status: 'upcoming', permissionRequired: 'revenue.view' },

  // HR/Employee schedules (gated by attendance.view)
  { id: '9', title: 'Interview Chemistry Tutor Candidate', subtitle: 'Verify syllabus knowledge audit criteria', time: '11:30 AM', duration: '45 mins', status: 'upcoming', permissionRequired: 'attendance.view' },
  { id: '10', title: 'HR Payout Calculations Sync', subtitle: 'Align tutor completed counts with Stripe payouts sheet', time: '2:00 PM', duration: '60 mins', status: 'upcoming', permissionRequired: 'attendance.view' },

  // General fallbacks
  { id: '14', title: 'Team Daily Operations Standup', subtitle: 'Align on operational priorities and daily targets', time: '9:30 AM', duration: '15 mins', status: 'completed', permissionRequired: undefined }
]

export function ScheduleWidget({ permissionsMap = {}, state, onRetry }: ScheduleWidgetProps) {
  const items = React.useMemo<ScheduleItem[]>(() => {
    if (state !== 'success') return []

    const matched = ALL_SCHEDULES.filter(item => {
      if (!item.permissionRequired) return true
      return !!permissionsMap[item.permissionRequired]
    })

    return matched.slice(0, 2) // Return top 2 matching schedules to keep grid uniform
  }, [permissionsMap, state])


  // ── Render States ────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Calendar size={16} className="text-accent" />
            <span>{"Today's Schedules"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex flex-col gap-4 select-none">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="flex gap-3">
              <Skeleton className="h-8 w-12 rounded-md shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-2.5 w-2/3" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (state === 'error') {
    return (
      <Card className="h-full border-error/20">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Calendar size={16} className="text-error" />
            <span>{"Today's Schedules"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 select-none">
          <Alert variant="danger" title="Schedule Sync Timeout">
            <span>Server database transaction timeout while synchronizing scheduling parameters.</span>
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-1.5 text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/30 rounded-md py-1.5 px-3 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Retry Calendar</span>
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
            <Calendar size={16} className="text-accent" />
            <span>{"Today's Schedules"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 pb-6 flex items-center justify-center">
          <EmptyState
            icon={<Calendar size={22} />}
            title="No events scheduled"
            description="Your schedule for today is completely clear. No classes, demos, or meetings are currently booked."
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
          <Calendar size={16} className="text-accent" />
          <span>{"Today's Schedules"}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-4 flex flex-col gap-3.5 select-text max-h-[320px] overflow-y-auto">
        {items.map(sch => {
          const badgeVariant =
            sch.status === 'ongoing' ? 'info' :
            sch.status === 'completed' ? 'success' : 'neutral'

          return (
            <div key={sch.id} className="flex gap-4 items-start select-text border-b border-border-color/30 pb-3 last:border-0 last:pb-0">
              {/* Time block */}
              <div className="flex flex-col items-center justify-center shrink-0 w-16 p-2 bg-surface-2 border border-border-color rounded-lg text-center select-none">
                <span className="text-[10px] font-bold text-text-subtle uppercase">Time</span>
                <span className="text-xs font-black text-text mt-0.5">{sch.time}</span>
              </div>

              {/* Info Block */}
              <div className="flex-1 min-w-0 select-text">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-text truncate max-w-[200px]">
                    {sch.title}
                  </h4>
                  <Badge variant={badgeVariant} className="scale-90 shrink-0">
                    {sch.status}
                  </Badge>
                </div>
                <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed select-text truncate max-w-[280px]">
                  {sch.subtitle}
                </p>
                <div className="flex items-center gap-1 text-[9px] text-text-subtle font-semibold mt-1 uppercase select-none">
                  <Clock size={10} className="shrink-0" />
                  <span>Duration: {sch.duration}</span>
                </div>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

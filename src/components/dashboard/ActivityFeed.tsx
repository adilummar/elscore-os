'use client'

import * as React from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { Alert } from '../ui/Alert'
import { EmptyState } from '../ui/EmptyState'
import { Avatar } from '../ui/Avatar'
import type { UserRole, WidgetState, ActivityItem } from './DashboardState'

export interface ActivityFeedProps {
  permissionsMap?: Record<string, boolean>
  state: WidgetState
  onRetry: () => void
}

const ALL_ACTIVITIES: ActivityItem[] = [
  // Lead activities (gated by lead.view)
  { id: '1', user: 'Supriya Das', action: 'Inbound lead profile generated via', target: 'Facebook Ads campaign', time: '5 mins ago', role: 'System Engine', permissionRequired: 'lead.view' },
  { id: '2', user: 'Vikram Seth', action: 'Transferred candidate qualified status to', target: 'Lead #LD-3801', time: '20 mins ago', role: 'Counsellor', permissionRequired: 'lead.view' },
  { id: '3', user: 'Vikram Seth', action: 'Logged callback details remark on', target: 'Lead #LD-3801', time: '40 mins ago', role: 'Counsellor', permissionRequired: 'lead.view' },

  // Academic activities (gated by academic.view)
  { id: '4', user: 'Rohan Sen', action: 'Allocated chemistry syllabus class to', target: 'Tutor Dr. Alok Mishra', time: '1 hour ago', role: 'Academic Head', permissionRequired: 'academic.view' },
  { id: '5', user: 'Tutor Sen', action: 'Marked attendance logs completed for', target: 'Class IB Syllabus Math', time: '15 mins ago', role: 'Tutor', permissionRequired: 'academic.view' },
  { id: '6', user: 'Tutor Mishra', action: 'Submitted syllabus curriculum roadmap for', target: 'Student #ST-9021', time: '1 hour ago', role: 'Tutor', permissionRequired: 'academic.view' },

  // Finance/Revenue activities (gated by revenue.view)
  { id: '7', user: 'Nisha Pillai', action: 'Approved financial handover for', target: 'Student #ST-9021', time: '10 mins ago', role: 'Admissions', permissionRequired: 'revenue.view' },
  { id: '8', user: 'Amit Varma', action: 'Processed hour packages billing for', target: 'Parent Esha Varma', time: '35 mins ago', role: 'Finance', permissionRequired: 'revenue.view' },
  { id: '9', user: 'Stripe Gateway', action: 'Payment hook success received for', target: 'Invoice #INV-3801', time: '8 mins ago', role: 'System', permissionRequired: 'revenue.view' },
  { id: '10', user: 'Finance Bot', action: 'Generated tuition billing invoice for', target: 'Student #ST-0902', time: '1 hour ago', role: 'Finance', permissionRequired: 'revenue.view' },

  // HR/Employee activities (gated by employee.view)
  { id: '11', user: 'System', action: 'New tutor candidate application received', target: 'Resume ID #TUT-9812', time: '12 mins ago', role: 'Academics Portal', permissionRequired: 'employee.view' },
  { id: '12', user: 'HR Team', action: 'Scheduled chemistry expert interview with', target: 'Candidate Dr. Roy', time: '1 hour ago', role: 'HR', permissionRequired: 'employee.view' },
  { id: '13', user: 'HR Team', action: 'Flagged attendance absence log for', target: 'Tutor Sen (Sick Leave)', time: '5 hours ago', role: 'HR', permissionRequired: 'employee.view' },

  // Operator/Admin activities (gated by hr.roles)
  { id: '14', user: 'System Sync', action: 'PostgREST schema tables successfully updated', target: 'Local caching layer', time: '2 mins ago', role: 'Database Core', permissionRequired: 'hr.roles' },
  { id: '15', user: 'Operator Bot', action: 'Flushed redis buffer caches', target: 'Internal API layer', time: '30 mins ago', role: 'Operator', permissionRequired: 'hr.roles' },
  { id: '16', user: 'Operator Bot', action: 'Updated master currency variables', target: 'Master Tables database', time: '2 hours ago', role: 'Operator', permissionRequired: 'hr.roles' },

  // General fallbacks
  { id: '17', user: 'Security Bot', action: 'New login session established successfully from', target: 'Mozilla/5.0 Agent', time: 'Just now', role: 'Security', permissionRequired: undefined },
  { id: '18', user: 'Inbox Manager', action: 'Compiled notification center unread summaries digest for', target: 'Your inbox', time: '1 hour ago', role: 'System', permissionRequired: undefined }
]

export function ActivityFeed({ permissionsMap = {}, state, onRetry }: ActivityFeedProps) {
  const items = React.useMemo<ActivityItem[]>(() => {
    if (state !== 'success') return []

    const matched = ALL_ACTIVITIES.filter(item => {
      if (!item.permissionRequired) return true
      return !!permissionsMap[item.permissionRequired]
    })

    return matched.slice(0, 3) // Return top 3 activities to keep grid uniform
  }, [permissionsMap, state])


  // ── Render States ────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Activity size={16} className="text-accent" />
            <span>Recent Activity Logs</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex flex-col gap-4 select-none">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="flex gap-3 items-center">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-2.5 w-1/3" />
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
            <Activity size={16} className="text-error" />
            <span>Recent Activity Logs</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 select-none">
          <Alert variant="danger" title="Activity Logs Timeout">
            <span>Server database transaction timeout while fetching recent operations audit log history.</span>
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-1.5 text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/30 rounded-md py-1.5 px-3 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Retry Fetching logs</span>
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
            <Activity size={16} className="text-accent" />
            <span>Recent Activity Logs</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 pb-6 flex items-center justify-center">
          <EmptyState
            icon={<Activity size={22} />}
            title="No activity recorded"
            description="Recent audit logs feed is empty. No database mutation operations have been tracked today."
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
          <Activity size={16} className="text-accent" />
          <span>Recent Activity Logs</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-4 flex flex-col gap-3.5 select-text max-h-[320px] overflow-y-auto">
        {items.map(act => (
          <div key={act.id} className="flex items-start gap-3 transition-colors border-b border-border-color/30 pb-3 last:border-0 last:pb-0 select-text">
            <Avatar initials={act.user} alt={act.user} size="sm" className="h-8 w-8 text-[9px] font-bold" />
            
            <div className="flex-1 select-text">
              <div className="text-xs text-text leading-relaxed select-text font-medium">
                <span className="font-bold text-text select-text">{act.user}</span>{' '}
                <span className="text-text-muted select-text">{act.action}</span>{' '}
                <span className="font-bold text-accent select-text">{act.target}</span>
              </div>
              
              <div className="flex items-center gap-2 text-[9px] text-text-subtle font-semibold mt-1 uppercase select-none">
                <span>{act.role}</span>
                <span>•</span>
                <span>{act.time}</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

'use client'

import * as React from 'react'
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { Alert } from '../ui/Alert'
import type { UserRole, WidgetState, KpiCardData } from './DashboardState'

export interface KpiCardsProps {
  role?: string
  permissionsMap?: Record<string, boolean>
  state: WidgetState
  onRetry: () => void
  dbMetrics?: {
    totalEmployees: number
    activeEmployees: number
    probationEmployees: number
    qualifiedLeads: number
    unassignedLeads: number
    directReportsCount: number
    employmentType: string
    employmentStatus: string
    effectiveDate: string
    totalInvoiced?: string
    totalCollected?: string
    overdueInvoices?: string
    demosCompleted?: string
    pendingHandovers?: string
    activeStudents?: string
    myActiveLeads?: number
    todaysFollowups?: number
    todaysDemos?: number
    pendingAdmissions?: number
    monthlyTargetProgress?: string
    conversionRate?: string
  }
}

const ALL_KPIS = (dbMetrics?: any): KpiCardData[] => [
  // Lead KPIs (gated by lead.view)
  { label: 'Unassigned Leads', value: dbMetrics ? `${dbMetrics.unassignedLeads}` : '12', change: '-45.0%', isPositive: true, description: 'New inquiry leads pending allocation', permissionRequired: 'lead.view' },
  { label: 'Qualified Leads', value: dbMetrics ? `${dbMetrics.qualifiedLeads}` : '356', change: '+15.2%', isPositive: true, description: 'MTD qualified conversion funnel', permissionRequired: 'lead.view' },
  { label: 'Avg Lead Age', value: '4.2 hrs', change: '-12.5%', isPositive: true, description: 'Inbound creation to call logging speed', permissionRequired: 'lead.view' },

  // Employee KPIs (gated by employee.view)
  { label: 'Active Employees', value: dbMetrics ? `${dbMetrics.activeEmployees} Active` : '82', change: '+12.4%', isPositive: true, description: 'Active contracted workforce profiles', permissionRequired: 'employee.view' },
  { label: 'Total Headcount', value: dbMetrics ? `${dbMetrics.totalEmployees} Profiles` : '1,482', change: '+8.2%', isPositive: true, description: 'Total headcount in system registry', permissionRequired: 'employee.view' },
  { label: 'Probation Employees', value: dbMetrics ? `${dbMetrics.probationEmployees} Profiles` : '14', change: '+4.5%', isPositive: true, description: 'Employees currently on probation assignment', permissionRequired: 'employee.view' },
  { label: 'Team Reporting Count', value: dbMetrics ? `${dbMetrics.directReportsCount} Reports` : '72.4%', change: '+5.8%', isPositive: true, description: 'Direct reports under management', permissionRequired: 'employee.view' },

  // Academic KPIs (gated by academic.view)
  { label: 'Classes Completed', value: '482', change: '+10.4%', isPositive: true, description: 'Class logs registered MTD', permissionRequired: 'academic.view' },
  { label: 'Active Student Base', value: '320', change: '+5.2%', isPositive: true, description: 'Assigned to active syllabus classrooms', permissionRequired: 'academic.view' },
  { label: 'Avg Attendance Rate', value: '94.2%', change: '+1.5%', isPositive: true, description: 'Calculated over all schedules June logs', permissionRequired: 'academic.view' },
  { label: 'Pending Handovers', value: '3', change: '-50.0%', isPositive: true, description: 'Qualified registrations needing tutor mapping', permissionRequired: 'academic.view' },

  // Finance/Revenue KPIs (gated by revenue.view)
  { label: 'Total Invoiced (MTD)', value: '₹18.4L', change: '+15.2%', isPositive: true, description: 'Billed tuition hour payments logs', permissionRequired: 'revenue.view' },
  { label: 'Total Collected (MTD)', value: '₹14.2L', change: '+12.4%', isPositive: true, description: 'Settled bank transfers and stripe cards', permissionRequired: 'revenue.view' },
  { label: 'Overdue Invoices', value: '8', change: '-20.0%', isPositive: true, description: 'Hour packages past payment dates', permissionRequired: 'revenue.view' },
  { label: 'Refund Rate (MTD)', value: '1.2%', change: '-0.4%', isPositive: true, description: 'Cancelled demo trials or syllabus dropouts', permissionRequired: 'revenue.view' },

  // Platform/Audit KPIs (gated by hr.roles)
  { label: 'Supabase API Success', value: '99.98%', change: '+0.02%', isPositive: true, description: 'HTTP REST query status codes', permissionRequired: 'hr.roles' },
  { label: 'Avg Query Latency', value: '35 ms', change: '-12.5%', isPositive: true, description: 'PostgREST select statement response speed', permissionRequired: 'hr.roles' },
  { label: 'Stripe Sync Delay', value: '0.8s', change: '-45.0%', isPositive: true, description: 'Webhook callback queue delay time', permissionRequired: 'hr.roles' },
  { label: 'Active User Logins', value: '24', change: '+14.2%', isPositive: true, description: 'Internal operating staff active sessions', permissionRequired: 'hr.roles' },

  // General fallbacks (displayed when no advanced view permissions are assigned)
  { label: 'Employment Type', value: dbMetrics ? dbMetrics.employmentType : 'Full Time', change: '—', isPositive: true, description: 'Your currently assigned employment type', permissionRequired: undefined },
  { label: 'Probation Status', value: dbMetrics ? dbMetrics.employmentStatus : 'Active', change: '—', isPositive: true, description: 'Your active employment assignment status', permissionRequired: undefined },
  { label: 'Assignment Effective Date', value: dbMetrics ? dbMetrics.effectiveDate : '—', change: '—', isPositive: true, description: 'Date of your active assignment', permissionRequired: undefined },
  { label: 'My Call Logs Completed', value: '142', change: '+18.0%', isPositive: true, description: 'MTD phone callback records', permissionRequired: undefined }
]

export function KpiCards({ role, permissionsMap = {}, state, onRetry, dbMetrics }: KpiCardsProps) {
  const cards = React.useMemo<KpiCardData[]>(() => {
    if (state !== 'success') return []

    // 1. CEO view: high-level organizational stats
    if (role === 'CEO') {
      return [
        { label: 'Total Headcount', value: dbMetrics ? `${dbMetrics.totalEmployees} Profiles` : '1,482', change: '+8.2%', isPositive: true, description: 'Total headcount in system registry' },
        { label: 'Active Employees', value: dbMetrics ? `${dbMetrics.activeEmployees} Active` : '82', change: '+12.4%', isPositive: true, description: 'Active contracted workforce profiles' },
        { label: 'Qualified Leads', value: dbMetrics ? `${dbMetrics.qualifiedLeads}` : '356', change: '+15.2%', isPositive: true, description: 'MTD qualified conversion funnel' },
        { label: 'Total Collected (MTD)', value: dbMetrics?.totalCollected || '₹14.2L', change: '+12.4%', isPositive: true, description: 'Settled bank transfers and stripe cards' }
      ]
    }

    // 2. Sales Head / Sales Manager view: sales pipeline details
    if (role === 'Sales Manager' || role === 'Sales Head') {
      return [
        { label: 'Unassigned Leads', value: dbMetrics ? `${dbMetrics.unassignedLeads}` : '12', change: '-45.0%', isPositive: true, description: 'New inquiry leads pending allocation' },
        { label: 'Qualified Leads', value: dbMetrics ? `${dbMetrics.qualifiedLeads}` : '356', change: '+15.2%', isPositive: true, description: 'MTD qualified conversion funnel' },
        { label: 'Avg Lead Age', value: '4.2 hrs', change: '-12.5%', isPositive: true, description: 'Inbound creation to call logging speed' },
        { label: 'Total Collected (MTD)', value: dbMetrics?.totalCollected || '₹14.2L', change: '+12.4%', isPositive: true, description: 'Settled bank transfers and stripe cards' }
      ]
    }

    // 3. Sales Counsellor view: operational KPIs only
    if (role === 'Counsellor') {
      return [
        { label: 'My Active Leads', value: dbMetrics?.myActiveLeads !== undefined ? `${dbMetrics.myActiveLeads}` : '18', change: '+12.0%', isPositive: true, description: 'Active assigned candidate leads' },
        { label: "Today's Follow-ups", value: dbMetrics?.todaysFollowups !== undefined ? `${dbMetrics.todaysFollowups}` : '6', change: '+5.0%', isPositive: true, description: 'Callbacks scheduled for today' },
        { label: "Today's Demos", value: dbMetrics?.todaysDemos !== undefined ? `${dbMetrics.todaysDemos}` : '4', change: '+25.0%', isPositive: true, description: 'Demo sessions scheduled today' },
        { label: 'Pending Admissions', value: dbMetrics?.pendingAdmissions !== undefined ? `${dbMetrics.pendingAdmissions}` : '3', change: '+8.0%', isPositive: true, description: 'Candidates awaiting final enrollment' },
        { label: 'Monthly Target Progress', value: dbMetrics?.monthlyTargetProgress || '78%', change: '+14.0%', isPositive: true, description: 'MTD target achievement rate' },
        { label: 'Conversion Rate', value: dbMetrics?.conversionRate || '24.5%', change: '+3.2%', isPositive: true, description: 'Lead to admission conversion ratio' }
      ]
    }

    // 4. Academic Head view: classroom metrics
    if (role === 'Academic Head') {
      return [
        { label: 'Classes Completed', value: dbMetrics?.demosCompleted || '482', change: '+10.4%', isPositive: true, description: 'Class logs registered MTD' },
        { label: 'Active Student Base', value: dbMetrics?.activeStudents || '320', change: '+5.2%', isPositive: true, description: 'Assigned to active syllabus classrooms' },
        { label: 'Pending Handovers', value: dbMetrics?.pendingHandovers || '3', change: '-50.0%', isPositive: true, description: 'Qualified registrations needing tutor mapping' },
        { label: 'Avg Attendance Rate', value: '94.2%', change: '+1.5%', isPositive: true, description: 'Calculated over all schedules June logs' }
      ]
    }

    // Default fallback: display general info cards
    const kpiList = ALL_KPIS(dbMetrics)
    const matched = kpiList.filter(card => {
      if (!card.permissionRequired) return true
      return !!permissionsMap[card.permissionRequired]
    })

    return matched.slice(0, 4)
  }, [role, permissionsMap, state, dbMetrics])


  // ── Render States ────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx} className="p-5">
            <CardContent className="p-0 flex flex-col gap-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-3 w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (state === 'error') {
    return (
      <div className="select-none">
        <Alert variant="danger" title="KPI Aggregations Sync Timeout">
          <span>Metabase caching database timeout while aggregating operational key indicators.</span>
          <button
            onClick={onRetry}
            className="mt-3 flex items-center gap-1.5 text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/30 rounded-md py-1.5 px-3 cursor-pointer"
          >
            <RefreshCw size={12} />
            <span>Force Re-fetch metrics</span>
          </button>
        </Alert>
      </div>
    )
  }

  if (state === 'empty') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx} className="p-5">
            <CardContent className="p-0 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">Metrics Unavailable</span>
              <span className="text-xl font-black text-text-muted">—</span>
              <span className="text-[10px] text-text-subtle leading-normal">No activity logs recorded under active profile criteria.</span>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${cards.length > 4 ? 'lg:grid-cols-3 xl:grid-cols-6' : 'lg:grid-cols-4'} gap-4 select-none`}>
      {cards.map(card => {
        const TrendIcon = card.isPositive ? TrendingUp : TrendingDown
        const trendColor = card.isPositive ? 'text-success' : 'text-error'
        const trendBg = card.isPositive ? 'bg-success/8 border-success/15' : 'bg-error/8 border-error/15'

        return (
          <Card key={card.label} className="p-5 border-border-color/60 bg-surface hover:border-border-color transition-colors shadow-sm select-text">
            <CardContent className="p-0 flex flex-col select-text">
              {/* Header Label & Trend badge */}
              <div className="flex items-start justify-between gap-2 mb-2 select-none">
                <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">
                  {card.label}
                </span>
                
                <span className={`flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${trendColor} ${trendBg}`}>
                  <TrendIcon size={12} className="shrink-0" />
                  <span>{card.change}</span>
                </span>
              </div>

              {/* Main value metric */}
              <div className="text-2xl font-black text-text tracking-tight select-text mb-1">
                {card.value}
              </div>

              {/* Description */}
              <span className="text-[10px] text-text-muted leading-relaxed select-text font-medium">
                {card.description}
              </span>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

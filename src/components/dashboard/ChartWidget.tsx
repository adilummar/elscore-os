'use client'

import * as React from 'react'
import { BarChart3, LineChart, PieChart, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { Alert } from '../ui/Alert'
import type { UserRole, WidgetState } from './DashboardState'

export interface ChartWidgetProps {
  role?: string
  permissionsMap?: Record<string, boolean>
  state: WidgetState
  onRetry: () => void
}

export function ChartWidget({ role, permissionsMap = {}, state, onRetry }: ChartWidgetProps) {
  // ── Render States ────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <BarChart3 size={16} className="text-accent" />
            <span>Operational Trends</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex flex-col gap-4 select-none">
          <Skeleton className="h-48 w-full rounded-lg" />
          <div className="flex gap-4">
            <Skeleton className="h-3 w-1/4" />
            <Skeleton className="h-3 w-1/3" />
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
            <BarChart3 size={16} className="text-error" />
            <span>Operational Trends</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 select-none">
          <Alert variant="danger" title="Chart Visualization Failure">
            <span>Critical charts mapping schema failed to compile svg pathways.</span>
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-1.5 text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/30 rounded-md py-1.5 px-3 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Retry Rendering</span>
            </button>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (state === 'empty') {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3 border-b border-border-color/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <BarChart3 size={16} className="text-accent" />
            <span>Operational Trends</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-12 pb-8 flex items-center justify-center">
          <div className="text-center select-none flex flex-col items-center justify-center gap-2 max-w-sm">
            <div className="h-10 w-10 bg-surface-2 border border-border-color rounded-lg flex items-center justify-center text-text-subtle shadow-sm mb-2">
              <BarChart3 size={20} />
            </div>
            <h4 className="text-xs font-bold text-text">No data to chart</h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              No historical trends logs are available for the active dashboard profile filters.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Define metadata-driven SVGs for each capability trend
  const charts: { permissionRequired: string; render: () => React.ReactNode }[] = [
    // 1. Monthly Recurring Revenue (revenue.view)
    {
      permissionRequired: 'revenue.view',
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs select-none">
            <span className="text-text font-bold flex items-center gap-1.5">
              <LineChart size={14} className="text-accent" />
              <span>Monthly Recurring Revenue (MTD Run rate)</span>
            </span>
            <span className="text-success font-black bg-success/8 px-1.5 py-0.5 rounded border border-success/15">+12.4% MoM</span>
          </div>
          
          <svg viewBox="0 0 500 200" className="w-full h-44 drop-shadow-sm select-none">
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-border)" strokeWidth="1" />

            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M 40 170 Q 150 110, 260 80 T 480 40 L 480 170 L 40 170 Z" fill="url(#chartGrad)" />

            <path d="M 40 170 Q 150 110, 260 80 T 480 40" fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />

            <circle cx="40" cy="170" r="4" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2.5" />
            <circle cx="150" cy="120" r="4" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2.5" />
            <circle cx="260" cy="80" r="4" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2.5" />
            <circle cx="480" cy="40" r="4" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2.5" />

            <text x="40" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Mar</text>
            <text x="150" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Apr</text>
            <text x="260" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">May</text>
            <text x="480" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Jun</text>
          </svg>
        </div>
      )
    },
    // 2. Conversion metrics (lead.view)
    {
      permissionRequired: 'lead.view',
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs select-none">
            <span className="text-text font-bold flex items-center gap-1.5">
              <BarChart3 size={14} className="text-accent" />
              <span>Conversion Metrics (Lead acquisition funnel)</span>
            </span>
            <span className="text-accent font-black bg-accent/8 px-1.5 py-0.5 rounded border border-accent/15">MTD Pipeline</span>
          </div>

          <svg viewBox="0 0 500 200" className="w-full h-44 drop-shadow-sm select-none">
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-border)" strokeWidth="1" />

            <rect x="70" y="30" width="40" height="140" rx="3" fill="var(--color-surface-3)" stroke="var(--color-border)" strokeWidth="0.5" />
            <rect x="70" y="30" width="40" height="140" rx="3" fill="var(--color-accent)" opacity="0.65" />
            
            <rect x="180" y="60" width="40" height="110" rx="3" fill="var(--color-surface-3)" stroke="var(--color-border)" strokeWidth="0.5" />
            <rect x="180" y="60" width="40" height="110" rx="3" fill="var(--color-accent)" opacity="0.8" />

            <rect x="290" y="90" width="40" height="80" rx="3" fill="var(--color-surface-3)" stroke="var(--color-border)" strokeWidth="0.5" />
            <rect x="290" y="90" width="40" height="80" rx="3" fill="var(--color-accent)" />

            <rect x="400" y="130" width="40" height="40" rx="3" fill="var(--color-surface-3)" stroke="var(--color-border)" strokeWidth="0.5" />
            <rect x="400" y="130" width="40" height="40" rx="3" fill="var(--color-success)" />

            <text x="90" y="22" fill="var(--color-text)" fontSize="9" fontWeight="700" textAnchor="middle">100%</text>
            <text x="200" y="52" fill="var(--color-text)" fontSize="9" fontWeight="700" textAnchor="middle">75%</text>
            <text x="310" y="82" fill="var(--color-text)" fontSize="9" fontWeight="700" textAnchor="middle">52%</text>
            <text x="420" y="122" fill="var(--color-text)" fontSize="9" fontWeight="700" textAnchor="middle">24%</text>

            <text x="90" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Inbound</text>
            <text x="200" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Contacted</text>
            <text x="310" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Qualified</text>
            <text x="420" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Enrolled</text>
          </svg>
        </div>
      )
    },
    // 3. Average classroom attendance (academic.view)
    {
      permissionRequired: 'academic.view',
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs select-none">
            <span className="text-text font-bold flex items-center gap-1.5">
              <BarChart3 size={14} className="text-accent" />
              <span>Average Classroom Attendance rate (Weekly Trends)</span>
            </span>
            <span className="text-success font-black bg-success/8 px-1.5 py-0.5 rounded border border-success/15">Avg: 94.2%</span>
          </div>

          <svg viewBox="0 0 500 200" className="w-full h-44 drop-shadow-sm select-none">
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-border)" strokeWidth="1" />

            <rect x="60" y="32" width="30" height="138" rx="2" fill="var(--color-accent)" />
            <rect x="140" y="26" width="30" height="144" rx="2" fill="var(--color-accent)" />
            <rect x="220" y="36" width="30" height="134" rx="2" fill="var(--color-accent)" />
            <rect x="300" y="30" width="30" height="140" rx="2" fill="var(--color-accent)" />
            <rect x="380" y="24" width="30" height="146" rx="2" fill="var(--color-success)" />

            <text x="75" y="162" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">92%</text>
            <text x="155" y="162" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">95%</text>
            <text x="235" y="162" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">91%</text>
            <text x="315" y="162" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">93%</text>
            <text x="395" y="162" fill="white" fontSize="8" fontWeight="700" textAnchor="middle">96%</text>

            <text x="75" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Week 1</text>
            <text x="155" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Week 2</text>
            <text x="235" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Week 3</text>
            <text x="315" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Week 4</text>
            <text x="395" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">Week 5</text>
          </svg>
        </div>
      )
    },
    // 4. Tutor Sourcing Funnel channels (employee.view)
    {
      permissionRequired: 'employee.view',
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs select-none">
            <span className="text-text font-bold flex items-center gap-1.5">
              <PieChart size={14} className="text-accent" />
              <span>Tutor Sourcing Funnel channels</span>
            </span>
            <span className="text-accent font-black bg-accent/8 px-1.5 py-0.5 rounded border border-accent/15">Active channels</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 h-44">
            <svg viewBox="0 0 100 100" className="h-36 w-36 select-none shrink-0">
              <circle cx="50" cy="50" r="35" fill="none" stroke="var(--color-accent)" strokeWidth="12" strokeDasharray="140 220" strokeDashoffset="0" />
              <circle cx="50" cy="50" r="35" fill="none" stroke="var(--color-success)" strokeWidth="12" strokeDasharray="50 220" strokeDashoffset="-140" />
              <circle cx="50" cy="50" r="35" fill="none" stroke="var(--color-warning)" strokeWidth="12" strokeDasharray="30 220" strokeDashoffset="-190" />
              <circle cx="50" cy="50" r="28" fill="var(--color-surface)" />
            </svg>

            <div className="flex flex-col gap-2.5 text-xs text-text select-text">
              <div className="flex items-center gap-2 select-text">
                <span className="h-3 w-3 rounded-sm bg-accent shrink-0" />
                <span className="font-bold select-text">Referrals (63%)</span>
              </div>
              <div className="flex items-center gap-2 select-text">
                <span className="h-3 w-3 rounded-sm bg-success shrink-0" />
                <span className="font-bold select-text">LinkedIn sourcing (23%)</span>
              </div>
              <div className="flex items-center gap-2 select-text">
                <span className="h-3 w-3 rounded-sm bg-warning shrink-0" />
                <span className="font-bold select-text">Direct Applicants (14%)</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    // 5. Internal database latency (hr.roles)
    {
      permissionRequired: 'hr.roles',
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs select-none">
            <span className="text-text font-bold flex items-center gap-1.5">
              <LineChart size={14} className="text-accent" />
              <span>Internal database Rest queries latency (ms)</span>
            </span>
            <span className="text-success font-black bg-success/8 px-1.5 py-0.5 rounded border border-success/15">Normal: 35ms</span>
          </div>

          <svg viewBox="0 0 500 200" className="w-full h-44 drop-shadow-sm select-none">
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-border)" strokeWidth="1" />

            <path d="M 40 120 L 100 130 L 160 85 L 220 90 L 280 60 L 340 70 L 400 110 L 480 65" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

            <circle cx="40" cy="120" r="3" fill="var(--color-accent)" />
            <circle cx="160" cy="85" r="3" fill="var(--color-accent)" />
            <circle cx="280" cy="60" r="3" fill="var(--color-accent)" />
            <circle cx="480" cy="65" r="3" fill="var(--color-accent)" />

            <text x="40" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">08:00</text>
            <text x="160" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">08:15</text>
            <text x="280" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">08:30</text>
            <text x="480" y="190" fill="var(--color-text-subtle)" fontSize="9" fontWeight="600" textAnchor="middle">08:45</text>
          </svg>
        </div>
      )
    }
  ]

  // Render the first chart matching active permissions
  const renderActiveChart = () => {
    const activeChart = charts.find(c => !!permissionsMap[c.permissionRequired])
    if (activeChart) {
      return activeChart.render()
    }
    // Fallbacks based on role or permissions
    if (role === 'Sales Manager' || role === 'Sales Head' || permissionsMap['lead.view']) {
      return charts[1].render() // Conversion metrics
    }
    if (role === 'Academic Head' || permissionsMap['academic.view']) {
      return charts[2].render() // Classroom attendance
    }
    // Default fallback for management roles: MRR / Financial revenue trend
    return charts[0].render()
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-3 border-b border-border-color/50">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <BarChart3 size={16} className="text-accent" />
          <span>Operational Trend Graphs</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-5">
        {renderActiveChart()}
      </CardContent>
    </Card>
  )
}


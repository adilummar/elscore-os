'use client'

import * as React from 'react'
import { GreetingHeader } from '@/components/dashboard/GreetingHeader'
import { KpiCards } from '@/components/dashboard/KpiCards'
import { MyWorkWidget } from '@/components/dashboard/MyWorkWidget'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { ChartWidget } from '@/components/dashboard/ChartWidget'
import { ActivityFeed } from '@/components/dashboard/ActivityFeed'
import { ScheduleWidget } from '@/components/dashboard/ScheduleWidget'
import { QuickLinks } from '@/components/dashboard/QuickLinks'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import type { UserRole, WidgetState } from '@/components/dashboard/DashboardState'
import { 
  setActiveRoleAction,
  punchCheckInAction,
  punchCheckOutAction,
  updateDashboardObjectivesAction,
  managerReviewCheckoutAction,
  startBreakAction,
  resumeWorkAction
} from './actions'

interface DashboardClientProps {
  metrics: {
    totalEmployees: number
    activeEmployees: number
    probationEmployees: number
    qualifiedLeads: number
    unassignedLeads: number
    directReportsCount: number
    employmentType: string
    employmentStatus: string
    effectiveDate: string
  }
  initialRole: string
  employeeName: string
  assignedRoles: string[]
  activeRoleName: string
  showSelector: boolean
  permissionsMap: Record<string, boolean>
  activeSession: any
  dailyObjectives: any[]
  dashboardStats: any
  healthStats: any
  employeeId: string
}

export function DashboardClient({ 
  metrics, 
  initialRole, 
  employeeName,
  assignedRoles,
  activeRoleName,
  showSelector,
  permissionsMap,
  activeSession: initialActiveSession,
  dailyObjectives: initialDailyObjectives,
  dashboardStats,
  healthStats,
  employeeId
}: DashboardClientProps) {
  // Ensure the initial role is a valid UserRole
  const defaultRole = (['CEO', 'Sales Manager', 'Counsellor', 'Academic Head', 'Finance', 'HR', 'Operator', 'Executive Director'].includes(initialRole) 
    ? initialRole 
    : 'Counsellor') as UserRole

  const [role, setRole] = React.useState<UserRole>(defaultRole)
  const [widgetState, setWidgetState] = React.useState<WidgetState>('success')
  const [lastRefresh, setLastRefresh] = React.useState<Date>(new Date())
  const [refreshCountdown, setRefreshCountdown] = React.useState(60)
  const [isPendingRoleChange, startRoleTransition] = React.useTransition()

  // Workforce Operations UI state
  const [activeSession, setActiveSession] = React.useState(initialActiveSession)
  const [objectives, setObjectives] = React.useState<{ text: string; completed: boolean }[]>(
    initialDailyObjectives && initialDailyObjectives.length > 0 
      ? initialDailyObjectives[0].objectives || [] 
      : []
  )
  const [newObjectiveText, setNewObjectiveText] = React.useState('')
  const [isCheckInOpen, setIsCheckInOpen] = React.useState(false)
  const [checkInRemarks, setCheckInRemarks] = React.useState('')
  const [isCheckoutOpen, setIsCheckoutOpen] = React.useState(false)
  const [eodSummary, setEodSummary] = React.useState('')
  const [opsError, setOpsError] = React.useState('')
  const [opsSuccess, setOpsSuccess] = React.useState('')


  const handleRoleChange = (newRoleName: string) => {
    startRoleTransition(async () => {
      try {
        await setActiveRoleAction(newRoleName)
        window.location.reload()
      } catch (err: any) {
        console.error('Failed to change active role:', err.message)
      }
    })
  }

  // 60-second automatic refresh timer
  React.useEffect(() => {
    const timer = setInterval(() => {
      setRefreshCountdown(prev => {
        if (prev <= 1) {
          setLastRefresh(new Date())
          return 60
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleManualRefresh = React.useCallback(() => {
    setLastRefresh(new Date())
    setRefreshCountdown(60)
    window.location.reload()
  }, [])

  const handleRetry = React.useCallback(() => {
    setWidgetState('loading')
    setTimeout(() => {
      setWidgetState('success')
    }, 1000)
  }, [])

  // Workforce Operations Handlers
  const handleOpenCheckIn = () => {
    setIsCheckInOpen(true)
  }

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!checkInRemarks.trim()) return
    setOpsError('')
    setOpsSuccess('')
    const res = await punchCheckInAction(employeeId, checkInRemarks)
    if (res.success) {
      setOpsSuccess('Checked in successfully! Operational session active.')
      setActiveSession(res.data)
      setIsCheckInOpen(false)
      window.location.reload()
    } else {
      setOpsError(res.error || 'Failed to check in.')
    }
  }

  const handleTakeBreak = async () => {
    setOpsError('')
    setOpsSuccess('')
    const res = await startBreakAction(activeSession.attendance_id)
    if (res.success) {
      setActiveSession(res.data)
      setOpsSuccess('Break started.')
    } else {
      setOpsError(res.error || 'Failed to start break.')
    }
  }

  const handleContinueWork = async () => {
    setOpsError('')
    setOpsSuccess('')
    const res = await resumeWorkAction(activeSession.attendance_id)
    if (res.success) {
      setActiveSession(res.data)
      setOpsSuccess('Work resumed.')
    } else {
      setOpsError(res.error || 'Failed to resume work.')
    }
  }

  const handleOpenCheckout = () => {
    setOpsError('')
    setOpsSuccess('')
    // Check if objectives or tasks are pending (custom frontend validation check warning)
    const pendingObjectives = objectives.filter(o => !o.completed).length
    if (pendingObjectives > 0) {
      alert(`Warning: You have ${pendingObjectives} pending daily objective(s). An EOD summary explanation is mandatory for checkout gating compliance.`);
    }
    setIsCheckoutOpen(true)
  }

  const handleCheckOutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeSession) return
    setOpsError('')
    setOpsSuccess('')

    const res = await punchCheckOutAction(activeSession.attendance_id, employeeId, eodSummary)
    if (res.success) {
      setOpsSuccess('Checkout request submitted. Manager review pending.')
      setActiveSession(res.data) // Update to Checked Out state, keeping the session
      setIsCheckoutOpen(false)
      setEodSummary('')
    } else {
      setOpsError(res.error || 'Failed to check out.')
    }
  }

  const handleAddObjective = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newObjectiveText.trim()) return
    const updated = [...objectives, { text: newObjectiveText.trim(), completed: false }]
    setObjectives(updated)
    setNewObjectiveText('')
    
    const res = await updateDashboardObjectivesAction(employeeId, updated)
    if (!res.success) {
      setOpsError(res.error || 'Failed to save objective.')
    }
  }

  const handleToggleObjective = async (index: number) => {
    const updated = objectives.map((o, idx) => 
      idx === index ? { ...o, completed: !o.completed } : o
    )
    setObjectives(updated)
    const res = await updateDashboardObjectivesAction(employeeId, updated)
    if (!res.success) {
      setOpsError(res.error || 'Failed to toggle objective.')
    }
  }

  const handleManagerReview = async (attendanceId: string, status: 'Approved' | 'Rejected') => {
    setOpsError('')
    setOpsSuccess('')
    const remarks = prompt(`Enter optional review comments for checkout ${status}:`)
    if (remarks === null) return

    const res = await managerReviewCheckoutAction(attendanceId, employeeId, status, remarks || undefined)
    if (res.success) {
      setOpsSuccess(`Checkout request ${status} successfully.`)
      window.location.reload()
    } else {
      setOpsError(res.error || 'Failed to process manager checkout review.')
    }
  }

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in text-text">
      
      {/* Dynamic Profile Welcome Banner */}
      <div className="bg-surface shadow-md rounded-2xl p-8 select-text flex justify-between items-center gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-text mb-1 tracking-tight">
            Welcome back, {employeeName}!
          </h2>
          <div className="text-sm text-text-muted flex items-center gap-2 flex-wrap mt-2">
            <span>Operational session active. Dashboard Scope:</span>
            <Badge variant="info">{role}</Badge>
            <span className="text-text-subtle">| Mode: {dashboardStats.dashboardType} Dashboard</span>
          </div>
        </div>

        {/* Workforce Clock Station Card */}
        <div className="bg-surface-2 border border-border-color/30 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-subtle">Workforce Station</span>
            {activeSession?.attendance_status === 'Checked Out' ? (
              <span className="text-xs font-semibold text-text-muted">Shift Completed</span>
            ) : activeSession?.attendance_status === 'On Break' ? (
              <span className="text-xs font-semibold text-amber-400">On Break</span>
            ) : (activeSession?.attendance_status === 'Checked In' || activeSession?.attendance_status === 'Working') ? (
              <span className="text-xs font-semibold text-success">Checked In: {activeSession.check_in_time || 'Active'}</span>
            ) : (
              <span className="text-xs font-semibold text-text-muted">Not Checked In</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!activeSession && (
              <Button size="sm" variant="primary" onClick={handleOpenCheckIn}>
                Clock In
              </Button>
            )}
            
            {(activeSession?.attendance_status === 'Checked In' || activeSession?.attendance_status === 'Working') && (
              <>
                <Button size="sm" variant="outline" className="border-amber-800 text-amber-300 hover:bg-amber-950/40" onClick={handleTakeBreak}>
                  Take Break
                </Button>
                <Button size="sm" variant="outline" className="border-rose-800 text-rose-300 hover:bg-rose-950/40" onClick={handleOpenCheckout}>
                  Clock Out
                </Button>
              </>
            )}
            
            {activeSession?.attendance_status === 'On Break' && (
              <>
                <Button size="sm" variant="primary" className="bg-amber-600 hover:bg-amber-700 text-white" onClick={handleContinueWork}>
                  Continue Work
                </Button>
                <Button size="sm" variant="outline" className="border-rose-800 text-rose-300 hover:bg-rose-950/40" onClick={handleOpenCheckout}>
                  Clock Out
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {opsError && (
        <div className="bg-rose-950/60 border border-rose-800 text-rose-300 p-4 rounded-xl text-sm">
          {opsError}
        </div>
      )}

      {opsSuccess && (
        <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-sm">
          {opsSuccess}
        </div>
      )}

      {/* 1. Greeting and date simulator controls header */}
      <GreetingHeader
        employeeName={employeeName}
        role={role}
        activeRoleName={activeRoleName}
        assignedRoles={assignedRoles}
        showSelector={showSelector}
        onRoleChange={handleRoleChange}
        widgetState={widgetState}
        onStateChange={setWidgetState}
        lastRefresh={lastRefresh}
        onManualRefresh={handleManualRefresh}
        refreshCountdown={refreshCountdown}
      />

      {/* 2. Operational Health Dashboard Widget (CEO / Operations Manager Dashboard level check) */}
      {healthStats && (
        <div className="bg-surface shadow-md rounded-2xl p-8 flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-border-color/30 pb-4">
            <div>
              <h2 className="text-xl font-bold text-text">Operational Health Dashboard</h2>
              <p className="text-sm text-text-muted mt-1">Live operational workforce indicators, pending approvals queue, and SLA compliance metrics.</p>
            </div>
            <Badge variant="success">Active Governance Scan</Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-surface-2 border border-border-color/30 rounded-2xl shadow-sm">
              <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Logged In Staff</span>
              <p className="text-3xl font-bold text-text mt-2">{healthStats.activeEmployeesCount || 0}</p>
            </div>
            <div className="p-5 bg-surface-2 border border-border-color/30 rounded-2xl shadow-sm">
              <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Pending Approvals</span>
              <p className="text-3xl font-bold text-warning mt-2">{healthStats.pendingApprovalsCount || 0}</p>
            </div>
            <div className="p-5 bg-surface-2 border border-border-color/30 rounded-2xl shadow-sm">
              <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Overdue Work Tasks</span>
              <p className="text-3xl font-bold text-error mt-2">{healthStats.overdueTasksCount || 0}</p>
            </div>
            <div className="p-5 bg-surface-2 border border-border-color/30 rounded-2xl shadow-sm">
              <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">SLA Breaches</span>
              <p className="text-3xl font-bold text-error mt-2">{healthStats.slaBreachesCount || 0}</p>
            </div>
          </div>

          {/* Department health breakdowns */}
          {healthStats.departmentHealth && healthStats.departmentHealth.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-bold text-text">Department Status Breakdowns</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {healthStats.departmentHealth.map((dept: any) => (
                  <div key={dept.departmentId} className="p-4 bg-surface-2 border border-border-color/30 rounded-xl flex flex-col gap-1.5 shadow-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-text">{dept.departmentName}</span>
                      <Badge variant={dept.healthStatus === 'Optimal' ? 'success' : 'warning'}>{dept.healthStatus}</Badge>
                    </div>
                    <div className="flex justify-between text-xs text-text-muted mt-2">
                      <span>Tasks: {dept.openTasksCount} open</span>
                      <span>SLA Breaches: {dept.slaBreachesCount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Grid for Daily Objectives & Manager Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Objectives Widget */}
        <div className="lg:col-span-6 bg-surface shadow-md rounded-2xl p-8 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-text">Today&apos;s Objectives Checklist</h2>
            <Badge variant="neutral">{objectives.filter(o => o.completed).length} / {objectives.length} Completed</Badge>
          </div>

          <form onSubmit={handleAddObjective} className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Add new objective item..."
              value={newObjectiveText}
              onChange={e => setNewObjectiveText(e.target.value)}
              className="flex-1 bg-surface-2 border border-border-color/30 text-text text-sm rounded-global px-4 py-2 outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
            />
            <Button type="submit" variant="primary" size="sm">
              Add
            </Button>
          </form>

          {objectives.length === 0 ? (
            <p className="text-sm text-text-muted py-4 text-center">No daily objectives scheduled for today.</p>
          ) : (
            <div className="flex flex-col gap-2.5 mt-2">
              {objectives.map((obj, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-surface-2 border border-border-color/30 rounded-xl shadow-sm">
                  <input
                    type="checkbox"
                    checked={obj.completed}
                    onChange={() => handleToggleObjective(idx)}
                    className="w-4 h-4 rounded accent-accent bg-surface-3 border-border-color/50"
                  />
                  <span className={`text-sm text-text ${obj.completed ? 'line-through text-text-muted/60' : ''}`}>
                    {obj.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Manager Checkout Review Widget */}
        {dashboardStats.dashboardType === 'Organization' && (
          <div className="lg:col-span-6 bg-surface shadow-md rounded-2xl p-8 flex flex-col gap-4">
            <h2 className="text-xl font-bold text-text">Checkout Gating Reviews</h2>
            {(!healthStats || !healthStats.pendingCheckoutApprovals || healthStats.pendingCheckoutApprovals.length === 0) ? (
              <p className="text-sm text-text-muted py-6 text-center">No pending checkout requests requiring review.</p>
            ) : (
              <div className="flex flex-col gap-3 mt-2">
                {healthStats.pendingCheckoutApprovals.map((req: any) => (
                  <div key={req.attendance_id} className="p-4 bg-surface-2 border border-border-color/30 rounded-xl flex flex-col gap-2.5 shadow-sm">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-sm font-semibold text-text">{req.employee_name || 'Employee'}</span>
                        <p className="text-xs text-text-subtle mt-1">ID: {req.employee_no} &bull; Check-In: {req.check_in_time} | Check-Out: {req.check_out_time}</p>
                      </div>
                      <Badge variant="warning">Review Pending</Badge>
                    </div>
                    <div className="bg-surface-3 p-3 rounded-lg text-xs text-text-muted font-mono border border-border-color/30">
                      <strong className="text-text">EOD Summary:</strong> {req.summary_log || 'None provided'}
                    </div>
                    <div className="flex gap-2 justify-end mt-2">
                      <Button variant="primary" size="sm" onClick={() => handleManagerReview(req.attendance_id, 'Approved')}>
                        Approve
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleManagerReview(req.attendance_id, 'Rejected')}>
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Role-based KPI cards — displaying actual database counts */}
      <KpiCards
        role={role}
        permissionsMap={permissionsMap}
        state={widgetState}
        onRetry={handleRetry}
        dbMetrics={metrics}
      />

      {/* 4. Grid for My Work & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <MyWorkWidget
            role={role}
            permissionsMap={permissionsMap}
            state={widgetState}
            onRetry={handleRetry}
          />
        </div>
        <div className="lg:col-span-4">
          <QuickActions
            role={role}
            permissionsMap={permissionsMap}
            state={widgetState}
            onRetry={handleRetry}
          />
        </div>
      </div>

      {/* 5. Grid for Charts and Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {role !== 'Counsellor' && (
          <div className="lg:col-span-8">
            <ChartWidget
              role={role}
              permissionsMap={permissionsMap}
              state={widgetState}
              onRetry={handleRetry}
            />
          </div>
        )}
        <div className={role !== 'Counsellor' ? 'lg:col-span-4' : 'lg:col-span-12'}>
          <ActivityFeed
            permissionsMap={permissionsMap}
            state={widgetState}
            onRetry={handleRetry}
          />
        </div>
      </div>

      {/* 6. Grid for Upcoming Schedule and Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <ScheduleWidget
            permissionsMap={permissionsMap}
            state={widgetState}
            onRetry={handleRetry}
          />
        </div>
        <div className="lg:col-span-4">
          <QuickLinks permissionsMap={permissionsMap} />
        </div>
      </div>


      {/* Checkout Gate Modal */}
      <Modal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title="Check-Out Operational Summary"
        description="Verify daily checkout compliance gating. Provide a mandatory summary description log detailing achievements or pending task resolutions."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsCheckoutOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCheckOutSubmit}>
              Submit Checkout Request
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input 
            label="EOD Work Summary" 
            placeholder="Describe completed objectives, handovers, and task blockages..." 
            value={eodSummary}
            onChange={e => setEodSummary(e.target.value)}
            required 
          />
        </div>
      </Modal>

      {/* Check-In Modal */}
      <Modal
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        title="Start Daily Operations"
        description="To begin your shift, please provide a brief summary of what you plan to accomplish today."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsCheckInOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCheckInSubmit} disabled={!checkInRemarks.trim()}>
              Confirm Clock In
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input 
            label="Today's Objectives / Remarks" 
            placeholder="What all things will you do today?" 
            value={checkInRemarks}
            onChange={e => setCheckInRemarks(e.target.value)}
            required 
          />
        </div>
      </Modal>

    </div>
  )
}

'use client'

import * as React from 'react'
import {
  Calendar,
  Clock,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Coffee,
  LogOut,
  Play,
  Briefcase,
  Sliders,
  Settings,
  Shield,
  FileText,
  UserCheck,
  AlertCircle
} from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'

// Types
import type { RawWorkingSchedule } from '@/repositories/WorkingScheduleRepository'
import type { RawAttendancePolicy } from '@/repositories/AttendancePolicyRepository'
import type { RawAttendance } from '@/repositories/AttendanceRepository'
import type { RawAvailability } from '@/repositories/AvailabilityRepository'

// Sub-components
import { AttendanceDetailsDrawer } from './AttendanceDetailsDrawer'
import { AvailabilityCalendar } from './AvailabilityCalendar'
import { WorkingScheduleEditor } from './WorkingScheduleEditor'
import { AttendanceApprovalScreen } from './AttendanceApprovalScreen'

// Actions
import {
  checkInAction,
  checkOutAction,
  startBreakAction,
  resumeFromBreakAction,
  assignScheduleToEmployeeAction,
  assignPolicyToEmployeeAction,
  setWorkingScheduleStatusAction,
  setAttendancePolicyStatusAction,
  createAttendancePolicyAction,
  updateAttendancePolicyAction,
} from './actions'

interface WorkforceListClientProps {
  schedules: RawWorkingSchedule[]
  policies: RawAttendancePolicy[]
  activeAttendance: RawAttendance[]
  personalHistory: RawAttendance[]
  availability: RawAvailability[]
  employees: any[]
  departments: any[]
  employeeMap: any[]
  departmentMap: any[]
  employeeId: string
  permissionsMap?: Record<string, boolean>
}

type MainTab = 'attendance' | 'availability' | 'schedules' | 'policies' | 'approvals'

export function WorkforceListClient({
  schedules,
  policies,
  activeAttendance,
  personalHistory,
  availability,
  employees,
  departments,
  employeeMap,
  departmentMap,
  employeeId,
  permissionsMap = {},
}: WorkforceListClientProps) {
  const toast = useToast()
  const [activeTab, setActiveTab] = React.useState<MainTab>('attendance')

  // Selected drawers / modals state
  const [selectedAttendance, setSelectedAttendance] = React.useState<RawAttendance | null>(null)
  const [isScheduleEditorOpen, setIsScheduleEditorOpen] = React.useState(false)
  const [editingSchedule, setEditingSchedule] = React.useState<RawWorkingSchedule | null>(null)

  // Policy Modal state
  const [isPolicyModalOpen, setIsPolicyModalOpen] = React.useState(false)
  const [editingPolicy, setEditingPolicy] = React.useState<RawAttendancePolicy | null>(null)
  const [policyName, setPolicyName] = React.useState('')
  const [policyReq, setPolicyReq] = React.useState<'Required' | 'Optional' | 'Not Required'>('Required')
  const [policyDesc, setPolicyDesc] = React.useState('')
  const [isPolicySaving, setIsPolicySaving] = React.useState(false)
  const [policyError, setPolicyError] = React.useState<string | null>(null)

  // Assign Schedule modal
  const [isAssignScheduleOpen, setIsAssignScheduleOpen] = React.useState(false)
  const [assignEmpId, setAssignEmpId] = React.useState('')
  const [assignSchId, setAssignSchId] = React.useState('')
  const [assignSchDate, setAssignSchDate] = React.useState('')
  const [isAssigningSchedule, setIsAssigningSchedule] = React.useState(false)

  // Assign Policy modal
  const [isAssignPolicyOpen, setIsAssignPolicyOpen] = React.useState(false)
  const [assignPolEmpId, setAssignPolEmpId] = React.useState('')
  const [assignPolId, setAssignPolId] = React.useState('')
  const [assignPolDate, setAssignPolDate] = React.useState('')
  const [isAssigningPolicy, setIsAssigningPolicy] = React.useState(false)

  // Availability Employee view override (for HR/managers)
  const [selectedAvailabilityEmpId, setSelectedAvailabilityEmpId] = React.useState(employeeId)

  // Personal state check-in widgets state
  const [personalActionLoading, setPersonalActionLoading] = React.useState(false)
  const [remarks, setRemarks] = React.useState('')

  // Map employee name/dept details for attendance display
  const employeesLookup = React.useMemo(() => new Map(employees.map(e => [e.employee_id, e])), [employees])
  const departmentsLookup = React.useMemo(() => new Map(departments.map(d => [d.department_id, d])), [departments])

  const getEmployeeName = (id: string) => {
    const emp = employeesLookup.get(id)
    return emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown'
  }

  const getEmployeeDeptName = (id: string) => {
    const emp = employeesLookup.get(id)
    if (!emp || !emp.department_id) return 'No Department'
    const dept = departmentsLookup.get(emp.department_id)
    return dept ? dept.name : 'Unknown Department'
  }

  // Find today's checkin session for the personal check-in card widget
  const todayStr = new Date().toISOString().split('T')[0]
  const todayPersonalRecord = personalHistory.find(
    (h) => h.work_date === todayStr && !h.corrected_by
  )

  // 1. Personal Widget handlers
  const handleCheckIn = async () => {
    setPersonalActionLoading(true)
    try {
      const res = await checkInAction({ remarks })
      if (res.success) {
        toast.success('Checked In', 'Check-in successfully recorded.')
        setRemarks('')
      } else {
        toast.error('Check In Failed', res.error || 'Failed to check in.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setPersonalActionLoading(false)
    }
  }

  const handleStartBreak = async () => {
    if (!todayPersonalRecord) return
    setPersonalActionLoading(true)
    try {
      const res = await startBreakAction(todayPersonalRecord.attendance_id, remarks)
      if (res.success) {
        toast.success('Break Started', 'Break starts timer registered.')
        setRemarks('')
      } else {
        toast.error('Operation Failed', res.error || 'Failed to start break.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setPersonalActionLoading(false)
    }
  }

  const handleResumeBreak = async () => {
    if (!todayPersonalRecord) return
    setPersonalActionLoading(true)
    try {
      const res = await resumeFromBreakAction(todayPersonalRecord.attendance_id, remarks)
      if (res.success) {
        toast.success('Work Resumed', 'Break ends. Work session resumed.')
        setRemarks('')
      } else {
        toast.error('Operation Failed', res.error || 'Failed to resume work.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setPersonalActionLoading(false)
    }
  }

  const handleCheckOut = async () => {
    if (!todayPersonalRecord) return
    setPersonalActionLoading(true)
    try {
      const res = await checkOutAction(todayPersonalRecord.attendance_id, remarks)
      if (res.success) {
        toast.success('Checked Out', 'Workday checkout successfully completed.')
        setRemarks('')
      } else {
        toast.error('Check Out Failed', res.error || 'Failed to check out.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setPersonalActionLoading(false)
    }
  }

  // 2. Policy Master Actions
  const handleOpenCreatePolicy = () => {
    setEditingPolicy(null)
    setPolicyName('')
    setPolicyReq('Required')
    setPolicyDesc('')
    setPolicyError(null)
    setIsPolicyModalOpen(true)
  }

  const handleOpenEditPolicy = (p: RawAttendancePolicy) => {
    setEditingPolicy(p)
    setPolicyName(p.name)
    setPolicyReq((p as any).policy_type as any)
    setPolicyDesc('')
    setPolicyError(null)
    setIsPolicyModalOpen(true)
  }

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsPolicySaving(true)
    setPolicyError(null)
    try {
      if (editingPolicy) {
        const res = await updateAttendancePolicyAction(editingPolicy.attendance_policy_id, {
          name: policyName,
          attendance_requirement: policyReq,
        })
        if (res.success) {
          toast.success('Policy Updated', 'Attendance policy changes saved.')
          setIsPolicyModalOpen(false)
        } else {
          setPolicyError(res.error || 'Failed to update policy.')
        }
      } else {
        const res = await createAttendancePolicyAction({
          name: policyName,
          attendance_requirement: policyReq,
          status: 'Active',
        })
        if (res.success) {
          toast.success('Policy Created', 'New attendance policy template created.')
          setIsPolicyModalOpen(false)
        } else {
          setPolicyError(res.error || 'Failed to create policy.')
        }
      }
    } catch (err: any) {
      setPolicyError(err.message || 'An error occurred.')
    } finally {
      setIsPolicySaving(false)
    }
  }

  // 3. Assignment Actions
  const handleAssignSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!assignEmpId || !assignSchId || !assignSchDate) {
      toast.error('Validation Error', 'All fields are required to assign a schedule.')
      return
    }
    setIsAssigningSchedule(true)
    try {
      const res = await assignScheduleToEmployeeAction({
        employee_id: assignEmpId,
        working_schedule_id: assignSchId,
        effective_date: assignSchDate,
      })
      if (res.success) {
        toast.success('Schedule Assigned', 'Working schedule assigned successfully.')
        setIsAssignScheduleOpen(false)
      } else {
        toast.error('Assignment Failed', res.error || 'Failed to assign schedule.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsAssigningSchedule(false)
    }
  }

  const handleAssignPolicy = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!assignPolEmpId || !assignPolId || !assignPolDate) {
      toast.error('Validation Error', 'All fields are required to assign a policy.')
      return
    }
    setIsAssigningPolicy(true)
    try {
      const res = await assignPolicyToEmployeeAction({
        employee_id: assignPolEmpId,
        attendance_policy_id: assignPolId,
        effective_date: assignPolDate,
      })
      if (res.success) {
        toast.success('Policy Assigned', 'Attendance policy assigned successfully.')
        setIsAssignPolicyOpen(false)
      } else {
        toast.error('Assignment Failed', res.error || 'Failed to assign policy.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsAssigningPolicy(false)
    }
  }

  // Schedule status toggle
  const handleToggleScheduleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await setWorkingScheduleStatusAction(id, nextStatus)
      if (res.success) {
        toast.success('Status Updated', `Working schedule set to ${nextStatus}.`)
      } else {
        toast.error('Failed', res.error || 'Failed to update schedule status.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    }
  }

  // Policy status toggle
  const handleTogglePolicyStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await setAttendancePolicyStatusAction(id, nextStatus)
      if (res.success) {
        toast.success('Status Updated', `Attendance policy template set to ${nextStatus}.`)
      } else {
        toast.error('Failed', res.error || 'Failed to update policy status.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    }
  }

  // Filter pending corrections for HR approval registry tab
  const pendingCorrections = React.useMemo(() => {
    // Schema doesn't currently support pending corrections (no is_correction field)
    return [] as RawAttendance[]
  }, [activeAttendance])

  // Map employee list to simple lookup name list for the approval feed
  const employeesMapLookup = React.useMemo(() => {
    const m = new Map<string, string>()
    employees.forEach(e => m.set(e.employee_id, `${e.first_name} ${e.last_name}`))
    return m
  }, [employees])

  // Columns definition: Active Attendance
  const activeAttendanceColumns: Column<RawAttendance>[] = [
    {
      key: 'employee_id',
      label: 'Employee',
      sortable: true,
      render: (_, item) => (
        <div className="flex flex-col select-text">
          <span className="font-semibold text-text">{getEmployeeName(item.employee_id)}</span>
          <span className="text-[10px] text-text-muted">{getEmployeeDeptName(item.employee_id)}</span>
        </div>
      ),
    },
    {
      key: 'check_in_at',
      label: 'Check In',
      sortable: true,
      render: (v) => (v ? new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'),
    },
    {
      key: 'break_minutes',
      label: 'Break Mins',
      sortable: true,
      render: (v) => (v !== null ? `${v}m` : '-'),
    },
    {
      key: 'check_out_at',
      label: 'Check Out',
      sortable: true,
      render: (v) => (v ? new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'),
    },
    {
      key: 'working_minutes',
      label: 'Working Hours',
      sortable: true,
      render: (v) => (v !== null ? `${(v / 60).toFixed(2)} hrs` : '-'),
    },
    {
      key: 'attendance_status',
      label: 'Status',
      sortable: true,
      render: (v, item) => (
        <div className="flex items-center gap-1.5 select-text">
          <Badge
            variant={
              v === 'Checked Out'
                ? 'success'
                : v === 'Checked In' || v === 'Working'
                ? 'info'
                : 'warning'
            }
          >
            {v}
          </Badge>
        </div>
      ),
    },
  ]

  // Columns definition: Schedules
  const scheduleColumns: Column<RawWorkingSchedule>[] = [
    { key: 'name', label: 'Schedule Name', sortable: true },
    {
      key: 'schedule_type',
      label: 'Schedule Type',
      render: (v) => <span className="text-xs font-semibold text-text-subtle select-text">{v}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (v) => <Badge variant={v === 'Active' ? 'success' : 'warning'}>{v}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, item) => (
        <div className="flex items-center gap-2">
          {permissionsMap['working_schedule.manage'] && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingSchedule(item)
                  setIsScheduleEditorOpen(true)
                }}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggleScheduleStatus(item.working_schedule_id, item.status)}
              >
                {item.status === 'Active' ? 'Deactivate' : 'Activate'}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  // Columns definition: Policies
  const policyColumns: Column<RawAttendancePolicy>[] = [
    { key: 'name', label: 'Policy Name', sortable: true },
    {
      key: 'attendance_requirement',
      label: 'Requirement Level',
      sortable: true,
      render: (v) => (
        <Badge outline={v !== 'Required' && v !== 'Optional'} variant={v === 'Required' ? 'danger' : v === 'Optional' ? 'warning' : 'neutral'}>
          {v}
        </Badge>
      ),
    },
    { key: 'description', label: 'Description' },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (v) => <Badge variant={v === 'Active' ? 'success' : 'warning'}>{v}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, item) => (
        <div className="flex items-center gap-2">
          {permissionsMap['attendance_policy.manage'] && (
            <>
              <Button variant="outline" size="sm" onClick={() => handleOpenEditPolicy(item)}>
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleTogglePolicyStatus(item.attendance_policy_id, item.status)}
              >
                {item.status === 'Active' ? 'Deactivate' : 'Activate'}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-color pb-5 select-none">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold tracking-tight text-text">Workforce Operations OS</h1>
          <p className="text-xs text-text-muted">
            Manage employee working schedules, daily attendance check-ins, logs, adjustments, and availability constraints.
          </p>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex bg-surface border border-border-color p-1 rounded-xl w-full sm:w-fit select-none">
        <button
          type="button"
          className={`flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'attendance'
              ? 'bg-surface-2 text-text shadow-sm'
              : 'text-text-muted hover:text-text'
          }`}
          onClick={() => setActiveTab('attendance')}
        >
          <Clock size={14} />
          <span>Attendance</span>
        </button>
        <button
          type="button"
          className={`flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'availability'
              ? 'bg-surface-2 text-text shadow-sm'
              : 'text-text-muted hover:text-text'
          }`}
          onClick={() => setActiveTab('availability')}
        >
          <Calendar size={14} />
          <span>Availability Calendar</span>
        </button>
        <button
          type="button"
          className={`flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'schedules'
              ? 'bg-surface-2 text-text shadow-sm'
              : 'text-text-muted hover:text-text'
          }`}
          onClick={() => setActiveTab('schedules')}
        >
          <Briefcase size={14} />
          <span>Work Schedules</span>
        </button>
        <button
          type="button"
          className={`flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'policies'
              ? 'bg-surface-2 text-text shadow-sm'
              : 'text-text-muted hover:text-text'
          }`}
          onClick={() => setActiveTab('policies')}
        >
          <Sliders size={14} />
          <span>Policies</span>
        </button>
        {permissionsMap['attendance.correct'] && (
          <button
            type="button"
            className={`flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'approvals'
                ? 'bg-surface-2 text-text shadow-sm'
                : 'text-text-muted hover:text-text'
            }`}
            onClick={() => setActiveTab('approvals')}
          >
            <UserCheck size={14} />
            <span>Approvals Queue</span>
            {pendingCorrections.length > 0 && (
              <Badge variant="warning" className="text-[9px] py-0 px-1 ml-1 animate-pulse">
                {pendingCorrections.length}
              </Badge>
            )}
          </button>
        )}
      </div>

      {/* Main Tab Sheets */}

      {/* TAB 1: Attendance Logs */}
      {activeTab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Personal Check In Widget */}
          <div className="flex flex-col gap-6 lg:col-span-1 select-text">
            <Card className="border border-border-color/80 p-5 rounded-2xl flex flex-col gap-4 shadow-sm relative overflow-hidden bg-surface">
              <div className="flex items-center justify-between border-b border-border-color/50 pb-3">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Clock Station</span>
                <Badge variant={todayPersonalRecord ? 'info' : 'neutral'} outline={!todayPersonalRecord}>
                  {todayPersonalRecord ? todayPersonalRecord.attendance_status : 'Not Clocked In'}
                </Badge>
              </div>

              {/* Status Display */}
              <div className="flex flex-col items-center justify-center py-6 text-center select-text">
                <span className="text-[32px] font-black tracking-tight text-text">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-xs font-semibold text-text-muted mt-1 select-text">
                  {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>

              {/* Remarks Field */}
              {(!todayPersonalRecord || todayPersonalRecord.attendance_status !== 'Checked Out') && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Station Remarks / Notes</label>
                  <Input
                    type="text"
                    placeholder="Enter context, reason for delay, or break comments..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="min-h-10 text-xs"
                  />
                </div>
              )}

              {/* Trigger Buttons */}
              <div className="flex flex-col gap-3 mt-2">
                {/* 1. If not started at all */}
                {!todayPersonalRecord && (
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={personalActionLoading}
                    onClick={handleCheckIn}
                    className="w-full gap-2 min-h-12 text-sm font-bold shadow-lg shadow-primary/20"
                  >
                    <Play size={18} />
                    <span>{personalActionLoading ? 'Registering...' : 'CLOCK IN'}</span>
                  </Button>
                )}

                {/* 2. Checked In state (Can Break, Can Check Out) */}
                {todayPersonalRecord && todayPersonalRecord.attendance_status === 'Checked In' && (
                  <div className="flex flex-col gap-3 w-full">
                    <Button
                      variant="outline"
                      size="lg"
                      disabled={personalActionLoading}
                      onClick={handleStartBreak}
                      className="w-full gap-2 min-h-11 border-warning/30 hover:border-warning hover:bg-warning/5 text-warning font-bold"
                    >
                      <Coffee size={16} />
                      <span>Take a Break</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="lg"
                      disabled={personalActionLoading}
                      onClick={handleCheckOut}
                      className="w-full gap-2 min-h-11 font-bold shadow-lg shadow-danger/10"
                    >
                      <LogOut size={16} />
                      <span>CLOCK OUT</span>
                    </Button>
                  </div>
                )}

                {/* 3. On Break state (Can Resume only) */}
                {todayPersonalRecord && todayPersonalRecord.attendance_status === 'On Break' && (
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={personalActionLoading}
                    onClick={handleResumeBreak}
                    className="w-full gap-2 min-h-12 text-sm font-bold shadow-lg shadow-primary/20"
                  >
                    <Play size={18} />
                    <span>{personalActionLoading ? 'Processing...' : 'RESUME WORK'}</span>
                  </Button>
                )}

                {/* 4. Working state (Can Break, Can Check Out) */}
                {todayPersonalRecord && todayPersonalRecord.attendance_status === 'Working' && (
                  <div className="flex flex-col gap-3 w-full">
                    <Button
                      variant="outline"
                      size="lg"
                      disabled={personalActionLoading}
                      onClick={handleStartBreak}
                      className="w-full gap-2 min-h-11 border-warning/30 hover:border-warning hover:bg-warning/5 text-warning font-bold"
                    >
                      <Coffee size={16} />
                      <span>Take a Break</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="lg"
                      disabled={personalActionLoading}
                      onClick={handleCheckOut}
                      className="w-full gap-2 min-h-11 font-bold shadow-lg shadow-danger/10"
                    >
                      <LogOut size={16} />
                      <span>CLOCK OUT</span>
                    </Button>
                  </div>
                )}

                {/* 5. Checked Out state */}
                {todayPersonalRecord && todayPersonalRecord.attendance_status === 'Checked Out' && (
                  <div className="bg-success/5 border border-success/20 rounded-xl p-4 flex items-center gap-3">
                    <CheckCircle className="text-success" size={24} />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-text">Shift Completed</span>
                      <span className="text-[10px] text-text-muted mt-0.5">
                        You checked out successfully today at {new Date(todayPersonalRecord.check_out_at!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Personal logs history list */}
            <Card className="border border-border-color/60 p-4 rounded-2xl flex flex-col gap-4 shadow-sm bg-surface select-text">
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider">My Recent Shift Logs</h4>
              <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto">
                {personalHistory.length === 0 ? (
                  <span className="text-xs text-text-muted italic text-center py-4">No recent shift logs</span>
                ) : (
                  personalHistory.map((h) => (
                    <div
                      key={h.attendance_id}
                      className="flex items-center justify-between p-2.5 hover:bg-surface-2 rounded-lg border border-border-color/30 cursor-pointer"
                      onClick={() => {
                        setSelectedAttendance(h)
                      }}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-text">{h.work_date}</span>
                        <span className="text-[10px] text-text-muted">
                          {h.check_in_at ? new Date(h.check_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'} -{' '}
                          {h.check_out_at ? new Date(h.check_out_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                        </span>
                      </div>
                      <Badge variant={h.attendance_status === 'Checked Out' ? 'success' : 'info'}>
                        {h.attendance_status}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Right Column: Full registry lookup */}
          <div className="lg:col-span-2">
            <DataTable
              columns={activeAttendanceColumns}
              data={activeAttendance}
              uniqueKey="attendance_id"
              emptyTitle="No daily attendance logs"
              emptyDescription="No employees checked in for today yet."
              onRowClick={(row) => {
                setSelectedAttendance(row)
              }}
            />
          </div>
        </div>
      )}

      {/* TAB 2: Availability Calendar */}
      {activeTab === 'availability' && (
        <div className="flex flex-col gap-6">
          {/* Employee switch (HR only) */}
          {permissionsMap['availability.update'] && (
            <div className="flex items-center gap-3 bg-surface-2 border border-border-color p-4 rounded-xl select-text">
              <span className="text-xs font-bold text-text-muted">Display availability for employee:</span>
              <div className="min-w-[200px]">
                <Select
                  value={selectedAvailabilityEmpId}
                  onChange={(e) => setSelectedAvailabilityEmpId(e.target.value)}
                >
                  <option value={employeeId}>My Calendar (Self)</option>
                  {employees
                    .filter((e) => e.employee_id !== employeeId)
                    .map((e) => (
                      <option key={e.employee_id} value={e.employee_id}>
                        {e.first_name} {e.last_name} ({e.email})
                      </option>
                    ))}
                </Select>
              </div>
            </div>
          )}

          <AvailabilityCalendar
            availability={availability}
            employeeId={selectedAvailabilityEmpId}
            permissionsMap={permissionsMap}
          />
        </div>
      )}

      {/* TAB 3: Schedules */}
      {activeTab === 'schedules' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end gap-2">
            {permissionsMap['working_schedule.manage'] && (
              <>
                <Button variant="outline" size="sm" onClick={() => setIsAssignScheduleOpen(true)}>
                  Assign Schedule to Employee
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => {
                    setEditingSchedule(null)
                    setIsScheduleEditorOpen(true)
                  }}
                >
                  <Plus size={16} />
                  <span>Create template</span>
                </Button>
              </>
            )}
          </div>
          <DataTable
            columns={scheduleColumns}
            data={schedules}
            uniqueKey="working_schedule_id"
            emptyTitle="No working schedule templates found"
          />
        </div>
      )}

      {/* TAB 4: Policies */}
      {activeTab === 'policies' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end gap-2">
            {permissionsMap['attendance_policy.manage'] && (
              <>
                <Button variant="outline" size="sm" onClick={() => setIsAssignPolicyOpen(true)}>
                  Assign Policy to Employee
                </Button>
                <Button variant="primary" size="sm" className="gap-1.5" onClick={handleOpenCreatePolicy}>
                  <Plus size={16} />
                  <span>Create Policy Template</span>
                </Button>
              </>
            )}
          </div>
          <DataTable
            columns={policyColumns}
            data={policies}
            uniqueKey="attendance_policy_id"
            emptyTitle="No attendance policies found"
          />
        </div>
      )}

      {/* TAB 5: Approvals Queue */}
      {activeTab === 'approvals' && permissionsMap['attendance.correct'] && (
        <AttendanceApprovalScreen
          pendingCorrections={pendingCorrections}
          employeesMap={employeesMapLookup}
        />
      )}

      {/* Render Side Drawers and Modals */}
      <AttendanceDetailsDrawer
        isOpen={selectedAttendance !== null}
        onClose={() => setSelectedAttendance(null)}
        record={selectedAttendance}
        employeeName={selectedAttendance ? getEmployeeName(selectedAttendance.employee_id) : ''}
        permissionsMap={permissionsMap}
      />

      <WorkingScheduleEditor
        isOpen={isScheduleEditorOpen}
        onClose={() => setIsScheduleEditorOpen(false)}
        editingSchedule={editingSchedule}
      />

      {/* Modal: Create/Edit Attendance Policy */}
      <Modal isOpen={isPolicyModalOpen} onClose={() => setIsPolicyModalOpen(false)} title={editingPolicy ? 'Edit Attendance Policy' : 'Create Attendance Policy'}>
        <form onSubmit={handleSavePolicy} className="flex flex-col gap-4 py-2 select-text">
          {policyError && (
            <Alert variant="danger" className="text-xs">
              {policyError}
            </Alert>
          )}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Policy Name</label>
            <Input
              type="text"
              required
              placeholder="e.g. Standard Required, Tutor Optional..."
              value={policyName}
              onChange={(e) => setPolicyName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Attendance Requirement</label>
            <Select value={policyReq} onChange={(e) => setPolicyReq(e.target.value as any)}>
              <option value="Required">Required</option>
              <option value="Optional">Optional</option>
              <option value="Not Required">Not Required</option>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Description</label>
            <Input
              type="text"
              placeholder="Detailed description of policy rule guidelines..."
              value={policyDesc}
              onChange={(e) => setPolicyDesc(e.target.value)}
            />
          </div>
          <Button variant="primary" type="submit" disabled={isPolicySaving} className="mt-2">
            {isPolicySaving ? 'Saving...' : editingPolicy ? 'Save Changes' : 'Create Policy'}
          </Button>
        </form>
      </Modal>

      {/* Modal: Assign Working Schedule to Employee */}
      <Modal isOpen={isAssignScheduleOpen} onClose={() => setIsAssignScheduleOpen(false)} title="Assign Schedule to Employee">
        <form onSubmit={handleAssignSchedule} className="flex flex-col gap-4 py-2 select-text">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Select Employee</label>
            <Select value={assignEmpId} onChange={(e) => setAssignEmpId(e.target.value)}>
              <option value="">Select Employee...</option>
              {employees.map((e) => (
                <option key={e.employee_id} value={e.employee_id}>
                  {e.first_name} {e.last_name} ({e.email})
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Select Working Schedule Template</label>
            <Select value={assignSchId} onChange={(e) => setAssignSchId(e.target.value)}>
              <option value="">Select Schedule Template...</option>
              {schedules
                .filter((s) => s.status === 'Active')
                .map((s) => (
                  <option key={s.working_schedule_id} value={s.working_schedule_id}>
                    {s.name} ({s.schedule_type})
                  </option>
                ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Effective Date</label>
            <Input type="date" value={assignSchDate} onChange={(e) => setAssignSchDate(e.target.value)} />
          </div>
          <Button variant="primary" type="submit" disabled={isAssigningSchedule} className="mt-2">
            {isAssigningSchedule ? 'Assigning...' : 'Assign Schedule'}
          </Button>
        </form>
      </Modal>

      {/* Modal: Assign Policy to Employee */}
      <Modal isOpen={isAssignPolicyOpen} onClose={() => setIsAssignPolicyOpen(false)} title="Assign Policy to Employee">
        <form onSubmit={handleAssignPolicy} className="flex flex-col gap-4 py-2 select-text">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Select Employee</label>
            <Select value={assignPolEmpId} onChange={(e) => setAssignPolEmpId(e.target.value)}>
              <option value="">Select Employee...</option>
              {employees.map((e) => (
                <option key={e.employee_id} value={e.employee_id}>
                  {e.first_name} {e.last_name} ({e.email})
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Select Attendance Policy Template</label>
            <Select value={assignPolId} onChange={(e) => setAssignPolId(e.target.value)}>
              <option value="">Select Policy Template...</option>
              {policies
                .filter((p) => p.status === 'Active')
                .map((p) => (
                  <option key={p.attendance_policy_id} value={p.attendance_policy_id}>
                    {p.name} ({p.policy_type})
                  </option>
                ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Effective Date</label>
            <Input type="date" value={assignPolDate} onChange={(e) => setAssignPolDate(e.target.value)} />
          </div>
          <Button variant="primary" type="submit" disabled={isAssigningPolicy} className="mt-2">
            {isAssigningPolicy ? 'Assigning...' : 'Assign Policy'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}

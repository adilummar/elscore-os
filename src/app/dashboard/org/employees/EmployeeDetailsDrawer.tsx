'use client'

import * as React from 'react'
import { Calendar, User, Phone, Mail, MapPin, Briefcase, Key, Users2, ShieldAlert, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { EmployeeWithDetails } from './page'
import { archiveEmployeeAction, resetEmployeePasswordAction } from './actions'
import type { RawDepartment } from '@/repositories/DepartmentRepository'
import type { RawDesignation } from '@/repositories/DesignationRepository'
import type { RawWorkingSchedule } from '@/repositories/WorkingScheduleRepository'
import type { RawAttendancePolicy } from '@/repositories/AttendancePolicyRepository'

interface EmployeeDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  employee: EmployeeWithDetails | null
  departments: RawDepartment[]
  designations: RawDesignation[]
  schedules: RawWorkingSchedule[]
  policies: RawAttendancePolicy[]
  onEmployeeArchived: () => void
  onOpenEditEmployee: (employee: EmployeeWithDetails) => void
  permissionsMap?: Record<string, boolean>
  bootstrapCeoId?: string | null
  roles?: { role_id: string; name: string; status: string }[]
}

export function EmployeeDetailsDrawer({
  isOpen,
  onClose,
  employee,
  departments,
  designations,
  schedules,
  policies,
  onEmployeeArchived,
  onOpenEditEmployee,
  permissionsMap,
  bootstrapCeoId,
  roles = []
}: EmployeeDetailsDrawerProps) {
  const toast = useToast()

  // Panel Collapsible State
  const [collapsedSections, setCollapsedSections] = React.useState<Record<string, boolean>>({
    personal: false,
    employment: false,
    reporting: false,
    roles: false,
    account: false
  })

  // Confirm delete dialog overlays
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = React.useState(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = React.useState(false)

  // Status transitions indicators
  const [isArchiving, setIsArchiving] = React.useState(false)
  const [isResetting, setIsResetting] = React.useState(false)

  if (!employee) return null

  const toggleSection = (section: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleArchive = async () => {
    setIsArchiving(true)
    try {
      const res = await archiveEmployeeAction(employee.employee_id)
      if (res.success) {
        onEmployeeArchived()
      } else {
        toast.error('Archiving Failed', res.error || 'Failed to archive employee profile.')
      }
    } catch (err: any) {
      toast.error('Archiving Error', err.message || 'An unexpected error occurred.')
    } finally {
      setIsArchiving(false)
      setIsArchiveConfirmOpen(false)
    }
  }

  const handleResetPassword = async () => {
    setIsResetting(true)
    try {
      const res = await resetEmployeePasswordAction(employee.employee_id, employee.email)
      if (res.success) {
        toast.success(
          'Password Reset Sent',
          `A secure reset link has been dispatched to ${employee.email} successfully.`
        )
      } else {
        toast.error('Reset Failed', res.error || 'Failed to trigger password reset flow.')
      }
    } catch (err: any) {
      toast.error('Reset Error', err.message || 'An unexpected error occurred.')
    } finally {
      setIsResetting(false)
      setIsResetConfirmOpen(false)
    }
  }

  const drawerFooter = (
    <div className="flex items-center justify-between w-full pt-1 select-none">
      {permissionsMap?.['employee.archive'] && employee && employee.employee_id !== bootstrapCeoId ? (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-error hover:bg-error-subtle"
          onClick={() => setIsArchiveConfirmOpen(true)}
          disabled={employee.status === 'Archived'}
          isLoading={isArchiving}
        >
          <ShieldAlert size={14} />
          <span>Archive Profile</span>
        </Button>
      ) : (
        <div />
      )}

      {permissionsMap?.['employee.update'] && (
        <Button
          variant="primary"
          size="sm"
          className="gap-1.5"
          onClick={() => onOpenEditEmployee(employee)}
        >
          <Briefcase size={14} />
          <span>Edit Details</span>
        </Button>
      )}
    </div>
  )

  // Map Department ID to Name in-memory
  const deptId = employee.active_assignment?.department_id
  const deptName = departments.find(d => d.department_id === deptId)?.name || 'General / Admin'

  // Map Designation ID to Title in-memory
  const desgId = employee.active_assignment?.designation_id
  const desgName = designations.find(d => d.designation_id === desgId)?.name || 'Staff'

  // Map Roles
  const employeeRoles = employee.employee_roles || []
  const activeRolesInfo = employeeRoles.map(er => {
    const roleDef = roles.find(r => r.role_id === er.role_id)
    return {
      name: roleDef?.name || 'Unknown Role',
      isPrimary: er.is_primary
    }
  }).sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0))

  // Map Schedule and Policy IDs to template names in-memory
  const scheduleId = employee.active_assignment?.working_schedule_id
  const scheduleName = schedules.find(s => s.working_schedule_id === scheduleId)?.name || 'No Schedule Assigned'

  const policyId = employee.active_assignment?.attendance_policy_id
  const policyName = policies.find(p => p.attendance_policy_id === policyId)?.name || 'No Policy Assigned'

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title={`${employee.first_name} ${employee.last_name}`}
        description={`Registry details for employee: ${employee.employee_no}`}
        footer={drawerFooter}
      >
        <div className="flex flex-col gap-6 select-text">
          
          {/* Action Bar (Reset Password Shortcut) */}
          <div className="bg-surface-2 border border-border-color rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm select-none">
            <div className="flex items-center gap-2">
              <Badge variant={employee.status === 'Active' || employee.status === 'Confirmed' ? 'success' : 'warning'}>
                {employee.status}
              </Badge>
              <span className="text-[10px] text-text-subtle font-mono">{employee.employee_no}</span>
            </div>
            
            {permissionsMap?.['employee.update'] && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 h-8 min-h-8"
                onClick={() => setIsResetConfirmOpen(true)}
                isLoading={isResetting}
              >
                <Key size={13} />
                <span>Reset Password</span>
              </Button>
            )}
          </div>

          {/* Section 1: Personal Profile */}
          <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
            <button
              onClick={() => toggleSection('personal')}
              className="w-full flex items-center justify-between bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <User size={14} className="text-accent" />
                <span>Personal Information</span>
              </div>
              {collapsedSections.personal ? <ChevronDown size={14} className="text-text-subtle" /> : <ChevronUp size={14} className="text-text-subtle" />}
            </button>

            {!collapsedSections.personal && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <Calendar size={14} className="text-text-subtle shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-text-subtle font-semibold uppercase">Date of Birth</span>
                    <span className="font-medium text-text">{employee.dob}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={14} className="text-text-subtle shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-text-subtle font-semibold uppercase">Phone Number</span>
                    <span className="font-medium text-text">{employee.phone_number}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={14} className="text-text-subtle shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-text-subtle font-semibold uppercase">Email Address</span>
                    <span className="font-medium text-text">{employee.email}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={14} className="text-text-subtle shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-text-subtle font-semibold uppercase">Home Address</span>
                    <span className="font-medium text-text">{employee.address || '—'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Employment state */}
          <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
            <button
              onClick={() => toggleSection('employment')}
              className="w-full flex items-center justify-between bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Briefcase size={14} className="text-accent" />
                <span>Employment Assignment</span>
              </div>
              {collapsedSections.employment ? <ChevronDown size={14} className="text-text-subtle" /> : <ChevronUp size={14} className="text-text-subtle" />}
            </button>

            {!collapsedSections.employment && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Employment Type</span>
                  <span className="font-medium text-text mt-1">
                    {employee.active_assignment?.employment_type || '—'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Employment Status</span>
                  <span className="font-medium text-text mt-1">
                    {employee.active_assignment?.employment_status || '—'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Department</span>
                  <span className="font-medium text-text mt-1">
                    {deptName}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Designation</span>
                  <span className="font-medium text-text mt-1">
                    {desgName}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Effective Date</span>
                  <span className="font-medium text-text mt-1">
                    {employee.active_assignment?.effective_date || '—'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Assignment State</span>
                  <span className="font-medium text-text mt-1">
                    {employee.active_assignment?.is_active ? 'Active Profile' : 'Historical Assignment'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Working Schedule</span>
                  <span className="font-medium text-text mt-1">
                    {scheduleName}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Attendance Policy</span>
                  <span className="font-medium text-text mt-1">
                    {policyName}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Reporting supervisor */}
          <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
            <button
              onClick={() => toggleSection('reporting')}
              className="w-full flex items-center justify-between bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Users2 size={14} className="text-accent" />
                <span>Reporting Structure</span>
              </div>
              {collapsedSections.reporting ? <ChevronDown size={14} className="text-text-subtle" /> : <ChevronUp size={14} className="text-text-subtle" />}
            </button>

            {!collapsedSections.reporting && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Supervisor / Manager</span>
                  <span className="font-medium text-text mt-1">
                    {employee.active_assignment?.reporting_manager_id ? 'Linked Manager' : 'No Manager (CEO / Indep)'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Relationship Effective Date</span>
                  <span className="font-medium text-text mt-1">
                    {employee.active_relationship?.effective_date || '—'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Section: System Roles */}
          <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
            <button
              onClick={() => toggleSection('roles')}
              className="w-full flex items-center justify-between bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className="text-accent" />
                <span>System Roles</span>
              </div>
              {collapsedSections.roles ? <ChevronDown size={14} className="text-text-subtle" /> : <ChevronUp size={14} className="text-text-subtle" />}
            </button>

            {!collapsedSections.roles && (
              <div className="p-4 flex flex-wrap gap-2 text-xs">
                {activeRolesInfo.length === 0 ? (
                  <span className="text-text-subtle italic">No system roles assigned.</span>
                ) : (
                  activeRolesInfo.map((r, i) => (
                    <div key={i} className={`px-2 py-1 rounded border ${r.isPrimary ? 'bg-accent/10 border-accent/20 text-accent font-semibold' : 'bg-surface border-border-color text-text-subtle'}`}>
                      {r.name} {r.isPrimary && '(Primary)'}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Section 4: Login account config */}
          <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
            <button
              onClick={() => toggleSection('account')}
              className="w-full flex items-center justify-between bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Key size={14} className="text-accent" />
                <span>System User Credentials</span>
              </div>
              {collapsedSections.account ? <ChevronDown size={14} className="text-text-subtle" /> : <ChevronUp size={14} className="text-text-subtle" />}
            </button>

            {!collapsedSections.account && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Login Username</span>
                  <span className="font-medium text-text mt-1">
                    {employee.user_account?.username || '—'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Account Status</span>
                  <span className="font-medium text-text mt-1">
                    {employee.user_account?.status || 'Inactive'}
                  </span>
                </div>
                <div className="flex flex-col sm:col-span-2">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Supabase Auth User ID</span>
                  <span className="font-mono text-[10px] text-text-muted mt-1 select-text">
                    {employee.user_account?.user_id || 'Not Associated'}
                  </span>
                </div>
              </div>
            )}
          </div>

        </div>
      </Drawer>

      {/* Confirmation Overlays */}
      <ConfirmDialog
        isOpen={isArchiveConfirmOpen}
        onClose={() => setIsArchiveConfirmOpen(false)}
        onConfirm={handleArchive}
        title="Archive Employee Profile"
        description={`Are you sure you want to archive ${employee.first_name} ${employee.last_name}? This will close all active employment assignments and revoke their active login credentials immediately.`}
        confirmLabel="Archive Employee"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleResetPassword}
        title="Reset Account Password"
        description={`Trigger password reset sequence for ${employee.first_name} ${employee.last_name}? A secure verification callback link will be dispatched to their registered email: ${employee.email}.`}
        confirmLabel="Send Reset Link"
        variant="primary"
      />
    </>
  )
}

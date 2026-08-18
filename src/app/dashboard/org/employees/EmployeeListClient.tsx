'use client'

import * as React from 'react'
import { Plus, Trash2, CheckSquare, X, Briefcase } from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { EmployeeDetailsDrawer } from './EmployeeDetailsDrawer'
import { EmployeeWithDetails } from './page'
import { registerEmployeeAction, updateEmployeeAction, archiveEmployeeAction } from './actions'
import type { RawDepartment } from '@/repositories/DepartmentRepository'
import type { RawDesignation } from '@/repositories/DesignationRepository'

import type { RawWorkingSchedule } from '@/repositories/WorkingScheduleRepository'
import type { RawAttendancePolicy } from '@/repositories/AttendancePolicyRepository'

interface EmployeeListClientProps {
  employees: EmployeeWithDetails[]
  departments: RawDepartment[]
  designations: RawDesignation[]
  schedules: RawWorkingSchedule[]
  policies: RawAttendancePolicy[]
  permissionsMap?: Record<string, boolean>
  roles?: { role_id: string; name: string; status: string }[]
  bootstrapCeoId?: string | null
}

type EmployeeStatus = 'Selected' | 'Joining' | 'Probation' | 'Confirmed' | 'Active' | 'On Leave' | 'Resigned' | 'Terminated' | 'Archived'
type EmploymentType = 'Full Time' | 'Part Time' | 'Online Full Time' | 'Online Part Time' | 'Online Tutor' | 'Freelancer' | 'Contract'
type AccountStatus = 'Active' | 'Inactive' | 'Locked'

export function EmployeeListClient({
  employees,
  departments,
  designations,
  schedules,
  policies,
  permissionsMap,
  roles = [],
  bootstrapCeoId
}: EmployeeListClientProps) {
  const toast = useToast()

  // Navigation & Drawer overlays
  const [selectedEmployee, setSelectedEmployee] = React.useState<EmployeeWithDetails | null>(null)
  const [isBulkArchiveConfirmOpen, setIsBulkArchiveConfirmOpen] = React.useState(false)

  // Sync selected employee state on prop updates
  React.useEffect(() => {
    if (selectedEmployee) {
      const updated = employees.find(e => e.employee_id === selectedEmployee.employee_id)
      if (updated) {
        setSelectedEmployee(updated)
      }
    }
  }, [employees])

  // Create / Edit modal state
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false)
  const [editingEmployee, setEditingEmployee] = React.useState<EmployeeWithDetails | null>(null)

  // Selection state for bulk actions
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string>>(new Set())

  // Mutation and request status states
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  // Form State Values
  const [firstName, setFirstName] = React.useState('')
  const [lastName, setLastName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [phoneNumber, setPhoneNumber] = React.useState('')
  const [address, setAddress] = React.useState('')
  const [dob, setDob] = React.useState('')
  const [status, setStatus] = React.useState<EmployeeStatus>('Selected')

  // User Account Form State
  const [username, setUsername] = React.useState('')
  const [accountStatus, setAccountStatus] = React.useState<AccountStatus>('Active')

  // Employment Assignment Form State
  const [selectedDepartmentIds, setSelectedDepartmentIds] = React.useState<string[]>([])
  const [designationId, setDesignationId] = React.useState('')
  const [employmentStatus, setEmploymentStatus] = React.useState<EmployeeStatus>('Probation')
  const [employmentType, setEmploymentType] = React.useState<EmploymentType>('Full Time')
  const [effectiveDate, setEffectiveDate] = React.useState('')

  // Reporting Manager state
  const [managerId, setManagerId] = React.useState('')

  // Auth account creation and role assignment form state
  const [createAuthAccount, setCreateAuthAccount] = React.useState(false)
  const [authPassword, setAuthPassword] = React.useState('')
  const [selectedRoleIds, setSelectedRoleIds] = React.useState<string[]>([])
  const [primaryRoleId, setPrimaryRoleId] = React.useState('')

  // Clean form values
  const resetForm = () => {
    setFirstName('')
    setLastName('')
    setEmail('')
    setPhoneNumber('')
    setAddress('')
    setDob('')
    setStatus('Selected')
    setUsername('')
    setAccountStatus('Active')
    setSelectedDepartmentIds([])
    setDesignationId('')
    setEmploymentStatus('Probation')
    setEmploymentType('Full Time')
    setEffectiveDate(new Date().toISOString().split('T')[0])
    setManagerId('')
    setCreateAuthAccount(false)
    setAuthPassword('')
    setSelectedRoleIds([])
    setPrimaryRoleId('')
    setSaveError(null)
  }

  const handleOpenCreate = () => {
    setEditingEmployee(null)
    resetForm()
    setIsFormModalOpen(true)
  }

  const handleOpenEdit = (emp: EmployeeWithDetails) => {
    setEditingEmployee(emp)
    setFirstName(emp.first_name)
    setLastName(emp.last_name)
    setEmail(emp.email)
    setPhoneNumber(emp.phone_number)
    setAddress(emp.address || '')
    setDob(emp.dob)
    setStatus(emp.status as EmployeeStatus)

    if (emp.user_account) {
      setUsername(emp.user_account.username)
      setAccountStatus(emp.user_account.status as AccountStatus)
    } else {
      setUsername('')
      setAccountStatus('Active')
    }

    if (emp.active_assignment) {
      setSelectedDepartmentIds(emp.active_assignment.department_id ? [emp.active_assignment.department_id] : [])
      setDesignationId(emp.active_assignment.designation_id || '')
      setEmploymentStatus(emp.active_assignment.employment_status as EmployeeStatus)
      setEmploymentType(emp.active_assignment.employment_type as EmploymentType)
      setEffectiveDate(emp.active_assignment.effective_date)
      setManagerId(emp.active_assignment.reporting_manager_id || '')
    } else {
      setSelectedDepartmentIds([])
      setDesignationId('')
      setEmploymentStatus('Probation')
      setEmploymentType('Full Time')
      setEffectiveDate(new Date().toISOString().split('T')[0])
      setManagerId('')
    }

    if (emp.employee_roles && emp.employee_roles.length > 0) {
      setSelectedRoleIds(emp.employee_roles.map(r => r.role_id))
      const primary = emp.employee_roles.find(r => r.is_primary)
      setPrimaryRoleId(primary ? primary.role_id : emp.employee_roles[0].role_id)
    } else {
      setSelectedRoleIds([])
      setPrimaryRoleId('')
    }
    setSaveError(null)
    setIsFormModalOpen(true)
  }

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveError(null)

    const isCeo = editingEmployee && editingEmployee.employee_id === bootstrapCeoId
    if (isCeo) {
      if (status !== 'Active') {
        setSaveError('Business Validation Error: The bootstrap CEO profile status must remain Active.')
        setIsSaving(false)
        return
      }
      if (accountStatus !== 'Active') {
        setSaveError('Business Validation Error: The bootstrap CEO user account cannot be deactivated.')
        setIsSaving(false)
        return
      }
      if (employmentStatus !== 'Active') {
        setSaveError('Business Validation Error: The bootstrap CEO active employment assignment status must remain Active.')
        setIsSaving(false)
        return
      }
    }

    // Construct registration structure payloads
    const employeeData = {
      first_name: firstName,
      last_name: lastName,
      email,
      phone_number: phoneNumber,
      address: address || undefined,
      dob,
      status
    }

    const userAccountData = {
      username,
      status: accountStatus
    }

    const assignmentData = {
      department_id: selectedDepartmentIds[0] || undefined,
      designation_id: designationId || undefined,
      employment_status: employmentStatus,
      employment_type: employmentType,
      effective_date: effectiveDate,
      reporting_manager_id: managerId || undefined
    }

    const reportingData = {
      manager_id: managerId || undefined,
      effective_date: effectiveDate
    }

    try {
      if (editingEmployee) {
        // Edit Action
        const res = await updateEmployeeAction(
          editingEmployee.employee_id,
          employeeData,
          userAccountData,
          assignmentData,
          reportingData,
          selectedRoleIds,
          primaryRoleId
        )

        if (res.success) {
          toast.success('Employee Profile Updated', `Profile details for ${firstName} ${lastName} successfully updated.`)
          setIsFormModalOpen(false)
          setSelectedEmployee(null) // close drawer to refresh details
        } else {
          setSaveError(res.error || 'Failed to update employee profile.')
        }
      } else {
        // Register Action
        const res = await registerEmployeeAction(
          employeeData,
          userAccountData,
          assignmentData,
          reportingData,
          selectedRoleIds,
          primaryRoleId || undefined,
          createAuthAccount,
          authPassword || undefined
        )

        if (res.success) {
          toast.success('Employee Registered', `Employee ${firstName} ${lastName} successfully registered in registry.`)
          setIsFormModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to register new employee.')
        }
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Save transaction failed.'
      setSaveError(errMsg)
    } finally {
      setIsSaving(false)
    }
  }

  // Bulk archiving
  const [isBulkProcessing, setIsBulkProcessing] = React.useState(false)

  const handleBulkArchive = async () => {
    if (selectedKeys.size === 0) return
    const ids = Array.from(selectedKeys)
    setIsBulkProcessing(true)

    try {
      let successfulCount = 0
      for (const employeeId of ids) {
        const res = await archiveEmployeeAction(employeeId)
        if (res.success) successfulCount++
      }

      toast.success(
        'Bulk Archive Complete',
        `Successfully archived ${successfulCount} out of ${ids.length} selected employee profiles.`
      )
      setSelectedKeys(new Set())
    } catch (err: any) {
      toast.error('Bulk Archiving Error', err.message || 'An error occurred during bulk archiving.')
    } finally {
      setIsBulkProcessing(false)
      setIsBulkArchiveConfirmOpen(false)
    }
  }

  // Row selection handler
  const columns: Column<EmployeeWithDetails>[] = [
    {
      key: 'employee_no',
      label: 'Employee No',
      sortable: true
    },
    {
      key: 'full_name',
      label: 'Employee Name',
      sortable: true,
      render: (_, item) => `${item.first_name} ${item.last_name}`
    },
    {
      key: 'email',
      label: 'Email Address'
    },
    {
      key: 'phone_number',
      label: 'Phone Number'
    },
    {
      key: 'department_id',
      label: 'Department',
      render: (_, item) => {
        const deptId = item.active_assignment?.department_id
        const dept = departments.find(d => d.department_id === deptId)
        return dept ? dept.name : 'General'
      }
    },
    {
      key: 'designation_id',
      label: 'Designation',
      render: (_, item) => {
        const desgId = item.active_assignment?.designation_id
        const desg = designations.find(d => d.designation_id === desgId)
        return desg ? desg.name : 'Staff'
      }
    },
    {
      key: 'employment_type',
      label: 'Type',
      render: (_, item) => {
        const type = item.active_assignment?.employment_type || '—'
        return <Badge variant="info">{type}</Badge>
      }
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (_, item) => {
        const statusVal = item.status
        let variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' = 'info'
        if (statusVal === 'Active' || statusVal === 'Confirmed') variant = 'success'
        else if (statusVal === 'Probation' || statusVal === 'Joining') variant = 'warning'
        else if (statusVal === 'Archived' || statusVal === 'Terminated') variant = 'danger'
        return <Badge variant={variant}>{statusVal}</Badge>
      }
    }
  ]

  // Filter dropdown selectors configuration
  const filters = [
    {
      key: 'status',
      label: 'Employment Status',
      options: [
        { value: 'Active', label: 'Active' },
        { value: 'Probation', label: 'Probation' },
        { value: 'Selected', label: 'Selected' },
        { value: 'Joining', label: 'Joining' },
        { value: 'Confirmed', label: 'Confirmed' },
        { value: 'On Leave', label: 'On Leave' },
        { value: 'Archived', label: 'Archived' }
      ]
    },
    {
      key: 'employment_type',
      label: 'Employment Type',
      options: [
        { value: 'Full Time', label: 'Full Time' },
        { value: 'Part Time', label: 'Part Time' },
        { value: 'Online Full Time', label: 'Online Full Time' },
        { value: 'Online Part Time', label: 'Online Part Time' },
        { value: 'Online Tutor', label: 'Online Tutor' },
        { value: 'Freelancer', label: 'Freelancer' },
        { value: 'Contract', label: 'Contract' }
      ]
    }
  ]

  // Create list of valid managers for dropdown picker (excluding the current editing employee)
  const managerOptions = employees
    .filter(emp => emp.status !== 'Archived' && (!editingEmployee || emp.employee_id !== editingEmployee.employee_id))
    .map(emp => ({
      value: emp.employee_id,
      label: `${emp.first_name} ${emp.last_name} (${emp.employee_no})`
    }))

  // Filter Active departments / designations for dropdown creation
  const activeDepartments = departments.filter(d => d.status === 'Active' || (editingEmployee && editingEmployee.active_assignment?.department_id === d.department_id))
  const activeDesignations = designations.filter(d => d.status === 'Active' || (editingEmployee && editingEmployee.active_assignment?.designation_id === d.designation_id))

  const DEPARTMENT_ROLE_MAP: Record<string, string[]> = {
    'Administration':           ['CEO', 'Executive Manager', 'Operation Manager'],
    'Human Resources':          ['HR Manager', 'HR Executive (Tutor Recruitment)'],
    'Marketing':                ['Marketing Executive', 'Performance Marketer', 'Graphic Designer'],
    'Sales':                    ['Sales Head', 'Sales Counsellor'],
    'Academics':                ['Academic Head', 'Academic Coordinator', 'Demo Coordinator'],
    'Finance':                  ['Accountant'],
  }

  const filteredRoles = React.useMemo(() => {
    if (selectedDepartmentIds.length === 0) return roles
    const allowedRoleNames = new Set(
      selectedDepartmentIds.flatMap(deptId => {
        const dept = activeDepartments.find(d => d.department_id === deptId)
        return dept ? (DEPARTMENT_ROLE_MAP[dept.name] || []) : []
      })
    )
    return roles.filter(r => allowedRoleNames.has(r.name))
  }, [selectedDepartmentIds, roles, activeDepartments])

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            Employee Directory Registry
          </h1>
          <p className="text-sm text-text-subtle select-text">
            Onboard new employees, manage user accounts, coordinate supervisor links, and track workforce career lifecycles.
          </p>
        </div>
        
        {permissionsMap?.['employee.create'] && (
          <Button variant="primary" className="gap-2 shrink-0 h-10 min-h-10 cursor-pointer" onClick={handleOpenCreate}>
            <Plus size={18} />
            <span>Register Employee</span>
          </Button>
        )}
      </div>

      {/* Floating Bulk Action Bar */}
      {selectedKeys.size > 0 && permissionsMap?.['employee.archive'] && (
        <div className="animate-slide-up fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-surface-2 border border-border-color shadow-2xl rounded-xl px-5 py-3.5 flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-border-color pr-4">
            <CheckSquare size={16} className="text-accent" />
            <span className="text-xs font-bold text-text">
              {selectedKeys.size} Selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              className="gap-1.5"
              onClick={() => setIsBulkArchiveConfirmOpen(true)}
              isLoading={isBulkProcessing}
            >
              <Trash2 size={13} />
              <span>Archive Profiles</span>
            </Button>
            
            <button
              onClick={() => setSelectedKeys(new Set())}
              className="text-text-subtle hover:text-text p-1 transition-colors outline-none cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Reusable Data Table Wrapper */}
      <div className="bg-surface border border-border-color rounded-xl overflow-hidden shadow-sm">
        <DataTable
          uniqueKey="employee_id"
          data={employees as any}
          columns={columns as any}
          filterOptions={filters}
          onSelectionChange={setSelectedKeys}
          onRowClick={(emp) => setSelectedEmployee(emp as EmployeeWithDetails)}
          emptyTitle="No Employees Registered"
          emptyDescription="Insert your first corporate profile into the Organization OS registry to begin."
        />
      </div>

      {/* 360° Detailed Employee Info Drawer */}
      <EmployeeDetailsDrawer
        isOpen={!!selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        employee={selectedEmployee}
        departments={departments}
        designations={designations}
        schedules={schedules}
        policies={policies}
        onEmployeeArchived={() => {
          setSelectedEmployee(null)
          toast.success('Profile Archived', 'Employee record archived and user login suspended.')
        }}
        onOpenEditEmployee={(emp) => {
          handleOpenEdit(emp)
        }}
        permissionsMap={permissionsMap}
        bootstrapCeoId={bootstrapCeoId}
        roles={roles}
      />

      {/* Save Form Modal Overlay */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingEmployee ? 'Update Employee Profile' : 'Onboard New Employee'}
        description={editingEmployee ? 'Modify employment details, designation settings or login credentials.' : 'Insert raw credentials and initial assignments to database org tables.'}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsFormModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveEmployee} isLoading={isSaving}>
              {editingEmployee ? 'Update Profile' : 'Onboard Profile'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveEmployee} className="flex flex-col gap-4 text-xs select-text">
          {saveError && (
            <Alert variant="danger" title="Registration Transaction Error">
              {saveError}
            </Alert>
          )}

          {/* Section: Personal Info */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold text-accent uppercase tracking-wider block border-b border-border-color pb-1 select-none">
              Personal Credentials
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="First Name"
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                placeholder="Rohan"
                required
              />
              <Input
                label="Last Name"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                placeholder="Sharma"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="rohan@elscore.com"
                type="email"
                required
              />
              <Input
                label="Phone Number"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Date of Birth"
                value={dob}
                onChange={e => setDob(e.target.value)}
                type="date"
                required
              />
              <Select
                label="Profile Status"
                value={status}
                onChange={e => setStatus(e.target.value as EmployeeStatus)}
                required
              >
                <option value="Selected">Selected</option>
                <option value="Joining">Joining</option>
                <option value="Probation">Probation</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Resigned">Resigned</option>
                <option value="Terminated">Terminated</option>
                <option value="Archived">Archived</option>
              </Select>
            </div>
            <Input
              label="Home Address (Optional)"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Flat 102, Building A, Tech Park Road, Bangalore"
            />
          </div>

          {/* Section: User Account */}
          <div className="flex flex-col gap-3 mt-2">
            <span className="text-[10px] font-bold text-accent uppercase tracking-wider block border-b border-border-color pb-1 select-none">
              Login Credentials
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="System Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="rohan_sharma"
                required
              />
              <Select
                label="Account State"
                value={accountStatus}
                onChange={e => setAccountStatus(e.target.value as AccountStatus)}
                required
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Locked">Locked</option>
              </Select>
            </div>
          </div>

          {/* Section: Auth & Role Settings (Only during Onboarding Creation) */}
          {!editingEmployee && (
            <div className="flex flex-col gap-3 mt-2">
              <span className="text-[10px] font-bold text-accent uppercase tracking-wider block border-b border-border-color pb-1 select-none">
                Auth & Role Settings
              </span>
              <div className="flex items-center gap-2 py-1 select-none">
                <input
                  type="checkbox"
                  id="createAuthAccount"
                  checked={createAuthAccount}
                  onChange={e => setCreateAuthAccount(e.target.checked)}
                  className="rounded border-border-color bg-surface-2 text-accent focus:ring-accent w-4 h-4 cursor-pointer"
                />
                <label htmlFor="createAuthAccount" className="text-xs font-semibold text-text-muted cursor-pointer">
                  Create login account for this employee
                </label>
              </div>
              
              {createAuthAccount && (
                <Input
                  label="Temporary Password"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  placeholder="SecurePassword123!"
                  type="password"
                  required
                />
              )}


            </div>
          )}

          {/* Section: Employment Details */}
          <div className="flex flex-col gap-3 mt-2">
            <span className="text-[10px] font-bold text-accent uppercase tracking-wider block border-b border-border-color pb-1 select-none">
              Employment Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Employment Type"
                value={employmentType}
                onChange={e => setEmploymentType(e.target.value as EmploymentType)}
                required
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Online Full Time">Online Full Time</option>
                <option value="Online Part Time">Online Part Time</option>
                <option value="Online Tutor">Online Tutor</option>
                <option value="Freelancer">Freelancer</option>
                <option value="Contract">Contract</option>
              </Select>
              <Select
                label="Initial Status Assignment"
                value={employmentStatus}
                onChange={e => setEmploymentStatus(e.target.value as EmployeeStatus)}
                required
              >
                <option value="Selected">Selected</option>
                <option value="Joining">Joining</option>
                <option value="Probation">Probation</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Active">Active</option>
              </Select>
            </div>
            
            {/* New Department and Designation Select Dropdowns */}
            <div className="flex flex-col gap-4">
              {/* Multi-Department Picker */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-text-muted">Department Assignments</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 bg-surface-2 border border-border-color rounded-lg">
                  {activeDepartments.map(dept => {
                    const isChecked = selectedDepartmentIds.includes(dept.department_id)
                    return (
                      <div key={dept.department_id} className="flex items-center gap-2 select-none">
                        <input
                          type="checkbox"
                          id={`dept-${dept.department_id}`}
                          checked={isChecked}
                          onChange={e => {
                            if (e.target.checked) {
                              setSelectedDepartmentIds(prev => [...prev, dept.department_id])
                            } else {
                              const nextDepts = selectedDepartmentIds.filter(id => id !== dept.department_id)
                              setSelectedDepartmentIds(nextDepts)
                              
                              if (nextDepts.length > 0) {
                                const allowedNames = new Set(
                                  nextDepts.flatMap(id => {
                                    const d = activeDepartments.find(ad => ad.department_id === id)
                                    return d ? (DEPARTMENT_ROLE_MAP[d.name] || []) : []
                                  })
                                )
                                setSelectedRoleIds(prevRoles => prevRoles.filter(roleId => {
                                  const role = roles.find(r => r.role_id === roleId)
                                  return role && allowedNames.has(role.name)
                                }))
                              }
                            }
                          }}
                          className="rounded border-border-color bg-surface text-accent focus:ring-accent w-3.5 h-3.5 cursor-pointer"
                        />
                        <label htmlFor={`dept-${dept.department_id}`} className="text-xs text-text cursor-pointer">
                          {dept.name}
                        </label>
                      </div>
                    )
                  })}
                </div>
                {selectedDepartmentIds.length === 0 && (
                  <p className="text-[10px] text-text-subtle italic">Select at least one department to filter available roles.</p>
                )}
              </div>

              {roles.length > 0 && (
                <div className={`flex flex-col gap-2 mt-2 ${selectedDepartmentIds.length === 0 ? 'opacity-50 pointer-events-none' : ''}`}>
                  <span className="text-xs font-semibold text-text-muted">Assign System Roles</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 bg-surface-2 border border-border-color rounded-lg max-h-36 overflow-y-auto">
                    {filteredRoles.map(r => {
                      const isChecked = selectedRoleIds.includes(r.role_id)
                      return (
                        <div key={r.role_id} className="flex items-center gap-2 select-none">
                          <input
                            type="checkbox"
                            id={`role-${r.role_id}`}
                            checked={isChecked}
                            onChange={e => {
                              if (e.target.checked) {
                                setSelectedRoleIds(prev => [...prev, r.role_id])
                                if (!primaryRoleId) setPrimaryRoleId(r.role_id)
                              } else {
                                setSelectedRoleIds(prev => prev.filter(id => id !== r.role_id))
                                if (primaryRoleId === r.role_id) setPrimaryRoleId('')
                              }
                            }}
                            className="rounded border-border-color bg-surface text-accent focus:ring-accent w-3.5 h-3.5 cursor-pointer"
                          />
                          <label htmlFor={`role-${r.role_id}`} className="text-xs text-text cursor-pointer">
                            {r.name}
                          </label>
                        </div>
                      )
                    })}
                  </div>

                  {selectedRoleIds.length > 0 && (
                    <Select
                      label="Primary Role Assignment"
                      value={primaryRoleId}
                      onChange={e => setPrimaryRoleId(e.target.value)}
                      required
                    >
                      <option value="">— Select Primary Role —</option>
                      {filteredRoles.filter(r => selectedRoleIds.includes(r.role_id)).map(r => (
                        <option key={r.role_id} value={r.role_id}>
                          {r.name}
                        </option>
                      ))}
                    </Select>
                  )}
                </div>
              )}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Designation Title"
                  value={designationId}
                  onChange={e => setDesignationId(e.target.value)}
                >
                  <option value="">— No Designation Title —</option>
                  {activeDesignations.map(desg => (
                    <option key={desg.designation_id} value={desg.designation_id}>
                      {desg.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Effective Assignment Date"
                value={effectiveDate}
                onChange={e => setEffectiveDate(e.target.value)}
                type="date"
                required
              />
              <Select
                label="Reporting Manager (Optional)"
                value={managerId}
                onChange={e => setManagerId(e.target.value)}
              >
                <option value="">— No Supervisor (CEO / Indep) —</option>
                {managerOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </Select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Bulk Archiving Dialog */}
      <ConfirmDialog
        isOpen={isBulkArchiveConfirmOpen}
        onClose={() => setIsBulkArchiveConfirmOpen(false)}
        onConfirm={handleBulkArchive}
        title="Archive Selected Employees"
        description={`Are you sure you want to archive ${selectedKeys.size} selected employee profiles? This will terminate their active assignments and deactivate system logins. This action is irreversible.`}
        confirmLabel="Archive Profiles"
        variant="danger"
      />

    </div>
  )
}

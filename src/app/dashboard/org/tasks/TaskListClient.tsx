'use client'

import * as React from 'react'
import {
  Plus,
  Search,
  SlidersHorizontal,
  Download,
  Trash2,
  CheckCircle,
  Eye,
  Settings,
  FolderLock,
  Timer,
  Clock,
  Layers,
  ArrowRight,
  ClipboardCheck,
  Building,
  User,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { TaskDetailsDrawer } from './TaskDetailsDrawer'
import {
  TaskEditorModal,
  TaskTypeEditorModal,
  ActingAssignmentEditorModal,
} from './TaskEditorModal'
import type { TaskRecord } from '@/repositories/TaskRepository'
import type { TaskType } from '@/repositories/TaskTypeRepository'
import type { TemporaryActingAssignmentRecord } from '@/repositories/TemporaryActingAssignmentRepository'
import type { RawEmployee } from '@/repositories/EmployeeRepository'
import type { RawDepartment } from '@/repositories/DepartmentRepository'
import type { RawRole } from '@/repositories/RoleRepository'
import type { RawAttendance } from '@/repositories/AttendanceRepository'
import {
  submitDailySummaryAction,
  expireActingAssignmentAction,
} from './actions'

interface TaskListClientProps {
  tasks: TaskRecord[]
  taskTypes: TaskType[]
  actingAssignments: TemporaryActingAssignmentRecord[]
  employees: RawEmployee[]
  departments: RawDepartment[]
  roles: RawRole[]
  activeAttendance: RawAttendance | null
  employeeId: string
  permissionsMap?: Record<string, boolean>
}

export function TaskListClient({
  tasks,
  taskTypes,
  actingAssignments,
  employees,
  departments,
  roles,
  activeAttendance,
  employeeId,
  permissionsMap = {},
}: TaskListClientProps) {
  const toast = useToast()

  // Tab control state
  const [activeTab, setActiveTab] = React.useState<'dashboard' | 'my-tasks' | 'team' | 'registry' | 'types' | 'acting'>('dashboard')

  // Selected entities for Drawer and Modals
  const [selectedTask, setSelectedTask] = React.useState<TaskRecord | null>(null)
  const [isTaskDrawerOpen, setIsTaskDrawerOpen] = React.useState(false)

  // Creation/Edit modals triggers
  const [isTaskModalOpen, setIsTaskModalOpen] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<TaskRecord | null>(null)

  const [isTypeModalOpen, setIsTypeModalOpen] = React.useState(false)
  const [editingType, setEditingType] = React.useState<TaskType | null>(null)

  const [isActingModalOpen, setIsActingModalOpen] = React.useState(false)
  const [editingActing, setEditingActing] = React.useState<TemporaryActingAssignmentRecord | null>(null)

  // Search & Filter controls
  const [searchQuery, setSearchQuery] = React.useState('')
  const [filterPriority, setFilterPriority] = React.useState('')
  const [filterStatus, setFilterStatus] = React.useState('')
  const [filterDepartment, setFilterDepartment] = React.useState('')
  const [filterAssignee, setFilterAssignee] = React.useState('')
  const [sortBy, setSortBy] = React.useState<'due_date' | 'created_at'>('due_date')

  // Bulk actions selection states
  const [selectedTaskIds, setSelectedTaskIds] = React.useState<string[]>([])
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = React.useState(false)

  // Checkout Daily Summary submission state
  const [isCheckoutOpen, setIsCheckoutOpen] = React.useState(false)
  const [dailySummary, setDailySummary] = React.useState('')
  const [isSubmittingCheckout, setIsSubmittingCheckout] = React.useState(false)

  // Expire assignment state
  const [isExpireConfirmOpen, setIsExpireConfirmOpen] = React.useState(false)
  const [expiringAssignmentId, setExpiringAssignmentId] = React.useState<string | null>(null)

  // Resolve Names helpers
  const getEmployeeName = (id: string) => {
    const emp = employees.find((e) => e.employee_id === id)
    return emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown'
  }

  const getDepartmentName = (id: string) => {
    const dept = departments.find((d) => d.department_id === id)
    return dept ? dept.name : 'Unknown'
  }

  const getRoleName = (id: string) => {
    const r = roles.find((role) => role.role_id === id)
    return r ? r.name : 'Unknown'
  }

  // Filter Tasks list
  const filteredTasks = React.useMemo(() => {
    return tasks.filter((t) => {
      const matchSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.task_number.toLowerCase().includes(searchQuery.toLowerCase())
      const matchPriority = !filterPriority || t.priority === filterPriority
      const matchStatus = !filterStatus || t.status === filterStatus
      const matchDept = !filterDepartment || t.department_id === filterDepartment
      const matchAssignee = !filterAssignee || t.assigned_to === filterAssignee
      return matchSearch && matchPriority && matchStatus && matchDept && matchAssignee
    }).sort((a, b) => {
      if (sortBy === 'due_date') {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
      } else {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })
  }, [tasks, searchQuery, filterPriority, filterStatus, filterDepartment, filterAssignee, sortBy])

  // Count metrics for widgets
  const myOpenTasks = React.useMemo(() => {
    return tasks.filter((t) => t.assigned_to === employeeId && !['Closed', 'Cancelled'].includes(t.status))
  }, [tasks, employeeId])

  const pendingVerificationCount = React.useMemo(() => {
    return tasks.filter((t) => t.status === 'Completed').length
  }, [tasks])

  // CSV Export Action
  const handleExportCSV = () => {
    const headers = 'Task Number,Title,Priority,Status,Assignee,Department,Due Date\n'
    const csvRows = filteredTasks.map((t) => {
      return `"${t.task_number}","${t.title.replace(/"/g, '""')}","${t.priority}","${t.status}","${getEmployeeName(
        t.assigned_to
      )}","${getDepartmentName(t.department_id)}","${t.due_date}"`
    })
    const csvContent = 'data:text/csv;charset=utf-8,' + headers + csvRows.join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `tasks_export_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Success', 'Export file downloaded.')
  }

  // Submit Checkout and Daily Summary Action
  const handleCheckoutSubmit = async () => {
    if (!activeAttendance) return
    setIsSubmittingCheckout(true)
    const res = await submitDailySummaryAction(activeAttendance.attendance_id, dailySummary)
    setIsSubmittingCheckout(false)
    if (res.success) {
      toast.success('Success', 'Summary submitted. Clock-out successful.')
      setIsCheckoutOpen(false)
      setDailySummary('')
    } else {
      toast.error('Error', res.error || 'Failed to check-out.')
    }
  }

  // Expire Delegation Action
  const handleConfirmExpireAssignment = async () => {
    if (!expiringAssignmentId) return
    const res = await expireActingAssignmentAction(expiringAssignmentId)
    setIsExpireConfirmOpen(false)
    setExpiringAssignmentId(null)
    if (res.success) {
      toast.success('Success', 'Acting role expired.')
    } else {
      toast.error('Error', res.error || 'Failed to expire role.')
    }
  }

  // Registry columns specification
  const registryColumns: Column<Record<string, any>>[] = [
    {
      key: 'task_number',
      label: 'Task No',
      render: (val, t: any) => <span className="font-mono text-xs font-bold text-accent">{t.task_number}</span>,
    },
    {
      key: 'title',
      label: 'Task Title',
      render: (val, t: any) => (
        <button
          onClick={() => {
            setSelectedTask(t)
            setIsTaskDrawerOpen(true)
          }}
          className="text-left font-semibold text-text hover:text-accent hover:underline block cursor-pointer"
        >
          {t.title}
        </button>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (val, t: any) => (
        <Badge
          variant={
            t.priority === 'Critical'
              ? 'danger'
              : t.priority === 'High'
              ? 'warning'
              : t.priority === 'Medium'
              ? 'info'
              : 'success'
          }
        >
          {t.priority}
        </Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (val, t: any) => (
        <Badge
          variant={
            t.status === 'Closed' || t.status === 'Verified'
              ? 'success'
              : t.status === 'Completed'
              ? 'info'
              : t.status === 'In Progress'
              ? 'info'
              : t.status === 'On Hold'
              ? 'warning'
              : t.status === 'Cancelled'
              ? 'danger'
              : 'neutral'
          }
        >
          {t.status}
        </Badge>
      ),
    },
    {
      key: 'assigned_to',
      label: 'Assignee',
      render: (val, t: any) => <span>{getEmployeeName(t.assigned_to)}</span>,
    },
    {
      key: 'due_date',
      label: 'Due Date',
      render: (val, t: any) => <span className="font-semibold text-xs">{t.due_date}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (val, t: any) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSelectedTask(t)
              setIsTaskDrawerOpen(true)
            }}
          >
            <Eye size={12} />
          </Button>
          {permissionsMap['task.update'] && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditingTask(t)
                setIsTaskModalOpen(true)
              }}
            >
              <Settings size={12} />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6 select-text text-text p-6">
      {/* Title Header Section */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between select-none">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daily Operations & Tasks</h1>
          <p className="text-xs text-text-muted">
            Manage daily checklist queues, workspace tasks, and acting roles assignments.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {permissionsMap['task.create'] && (
            <Button
              variant="primary"
              className="gap-1.5"
              onClick={() => {
                setEditingTask(null)
                setIsTaskModalOpen(true)
              }}
            >
              <Plus size={16} />
              <span>Create Task</span>
            </Button>
          )}
        </div>
      </div>

      {/* Tabs navigation menu bar */}
      <div className="flex border-b border-border-color bg-surface-2 p-1 rounded-xl w-fit gap-1 select-none">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'
          }`}
        >
          Operations Dashboard
        </button>
        <button
          onClick={() => setActiveTab('my-tasks')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'my-tasks' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'
          }`}
        >
          My Tasks ({myOpenTasks.length})
        </button>
        {permissionsMap['task.verify'] && (
          <button
            onClick={() => setActiveTab('team')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'team' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'
            }`}
          >
            Team Workload
          </button>
        )}
        <button
          onClick={() => setActiveTab('registry')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'registry' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'
          }`}
        >
          Task Registry
        </button>
        <button
          onClick={() => setActiveTab('types')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'types' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'
          }`}
        >
          Task Types
        </button>
        <button
          onClick={() => setActiveTab('acting')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'acting' ? 'bg-accent text-white' : 'text-text-muted hover:text-text'
          }`}
        >
          Acting Assignments
        </button>
      </div>

      {/* TABS CONTAINER PANELS */}

      {/* TAB 1: OPERATIONS DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Quick Clock station and daily summary checklist block */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 select-none">
            <div className="bg-surface-2 p-5 border border-border-color rounded-2xl flex flex-col gap-3 justify-between">
              <div className="flex items-center gap-2">
                <Clock className="text-accent" size={20} />
                <h3 className="font-bold text-sm">Clock Station Status</h3>
              </div>
              <p className="text-xs text-text-muted">
                {activeAttendance
                  ? `Checked in at ${new Date(activeAttendance.check_in_at!).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}`
                  : 'You have not checked in today yet.'}
              </p>
              {activeAttendance && activeAttendance.attendance_status !== 'Checked Out' ? (
                <Button variant="outline" className="text-error border-error/20 hover:bg-error-subtle w-full" onClick={() => setIsCheckoutOpen(true)}>
                  Submit Summary & Clock-Out
                </Button>
              ) : (
                <Button variant="outline" disabled className="w-full">
                  No Active Shift Session
                </Button>
              )}
            </div>

            <div className="bg-surface-2 p-5 border border-border-color rounded-2xl flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">My Open Tasks</h3>
                <Timer size={16} className="text-accent" />
              </div>
              <span className="text-3xl font-extrabold tracking-tight">{myOpenTasks.length}</span>
              <p className="text-[11px] text-text-muted">High priority workload: {myOpenTasks.filter(x => ['High', 'Critical'].includes(x.priority)).length}</p>
            </div>

            <div className="bg-surface-2 p-5 border border-border-color rounded-2xl flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">Pending Verification</h3>
                <ClipboardCheck size={16} className="text-accent" />
              </div>
              <span className="text-3xl font-extrabold tracking-tight">{pendingVerificationCount}</span>
              <p className="text-[11px] text-text-muted">Tasks waiting manager validation review approvals.</p>
            </div>
          </div>

          {/* Today's Checklist Agenda */}
          <div className="bg-surface-2 border border-border-color rounded-2xl p-5">
            <h3 className="font-bold text-sm mb-4">Today's Agenda Checklist</h3>
            {myOpenTasks.length === 0 ? (
              <div className="text-center py-8 text-text-muted">
                <CheckCircle className="mx-auto mb-2 opacity-30 text-success" size={28} />
                <p className="text-xs">Your checklist is clear. Excellent job!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myOpenTasks.map((t) => (
                  <div
                    key={t.task_id}
                    onClick={() => {
                      setSelectedTask(t)
                      setIsTaskDrawerOpen(true)
                    }}
                    className="flex items-center justify-between bg-surface border border-border-color p-3.5 rounded-xl cursor-pointer hover:border-accent hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] font-bold text-accent">{t.task_number}</span>
                      <span className="text-xs font-bold">{t.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={t.priority === 'Critical' ? 'danger' : t.priority === 'High' ? 'warning' : 'info'}>
                        {t.priority}
                      </Badge>
                      <ArrowRight size={14} className="text-text-muted" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MY TASKS */}
      {activeTab === 'my-tasks' && (
        <div className="space-y-4 select-text">
          {myOpenTasks.length === 0 ? (
            <div className="text-center py-12 bg-surface-2 border border-border-color rounded-2xl text-text-muted select-none">
              <CheckCircle className="mx-auto mb-3 opacity-30 text-success" size={32} />
              <h3 className="font-bold text-sm">Clean Desk!</h3>
              <p className="text-xs mt-1">You have zero outstanding tasks assigned today.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myOpenTasks.map((t) => (
                <div
                  key={t.task_id}
                  onClick={() => {
                    setSelectedTask(t)
                    setIsTaskDrawerOpen(true)
                  }}
                  className="bg-surface-2 border border-border-color p-4.5 rounded-2xl flex flex-col justify-between h-[150px] cursor-pointer hover:border-accent hover:shadow-sm transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-accent">{t.task_number}</span>
                      <Badge variant={getStatusVariant(t.status) as any}>{t.status}</Badge>
                    </div>
                    <h3 className="text-sm font-bold tracking-tight leading-tight line-clamp-1">{t.title}</h3>
                    <p className="text-xs text-text-muted line-clamp-2">{t.description || 'No description added.'}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border-color mt-2 select-none">
                    <span className="text-[10px] text-text-muted flex items-center gap-1">
                      <Clock size={10} />
                      <span>Due {t.due_date}</span>
                    </span>
                    <Badge variant={getPriorityVariant(t.priority) as any} className="scale-90">{t.priority}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TEAM WORKLOAD BOARD */}
      {activeTab === 'team' && (
        <div className="space-y-6 select-text">
          <div className="bg-surface-2 border border-border-color rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-sm">Workload Distribution by Team Members</h3>
            <div className="space-y-3">
              {employees.slice(0, 8).map((emp) => {
                const empTasks = tasks.filter((t) => t.assigned_to === emp.employee_id && !['Closed', 'Cancelled'].includes(t.status))
                const criticalCount = empTasks.filter((t) => ['High', 'Critical'].includes(t.priority)).length
                return (
                  <div key={emp.employee_id} className="flex items-center justify-between bg-surface border border-border-color p-3.5 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-2 flex items-center justify-center font-bold text-xs border border-border-color text-accent select-none">
                        {emp.first_name[0]}{emp.last_name[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold">{emp.first_name} {emp.last_name}</h4>
                        <span className="text-[10px] text-text-muted">{emp.employee_no}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 select-none">
                      <div className="text-right">
                        <span className="text-xs font-extrabold block">{empTasks.length} active tasks</span>
                        {criticalCount > 0 && (
                          <span className="text-[9px] text-error font-bold">{criticalCount} urgent logs</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TASK REGISTRY */}
      {activeTab === 'registry' && (
        <div className="space-y-4 select-text">
          {/* Query controls dashboard */}
          <div className="bg-surface-2 p-4 border border-border-color rounded-2xl flex flex-col md:flex-row gap-3 items-center justify-between select-none">
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <div className="relative w-full md:w-[220px]">
                <Search size={14} className="absolute left-3 top-3 text-text-muted" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-surface border border-border-color rounded-lg text-text focus:outline-none focus:border-accent"
                  placeholder="Search task number or title..."
                />
              </div>

              <Select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="scale-90"
              >
                <option value="">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>

              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="scale-90"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Verified">Verified</option>
                <option value="Closed">Closed</option>
                <option value="Cancelled">Cancelled</option>
              </Select>

              <Select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="scale-90"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.department_id} value={d.department_id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex items-center gap-2 select-none">
              <Button variant="outline" className="gap-1.5" onClick={handleExportCSV}>
                <Download size={14} />
                <span>Export CSV</span>
              </Button>
            </div>
          </div>

          <DataTable
            data={filteredTasks}
            columns={registryColumns}
            uniqueKey="task_id"
            emptyTitle="No tasks found"
            emptyDescription="No tasks found matching queries."
          />
        </div>
      )}

      {/* TAB 5: TASK TYPES TEMPLATES */}
      {activeTab === 'types' && (
        <div className="space-y-4 select-text">
          <div className="flex items-center justify-between select-none">
            <h3 className="font-bold text-sm">Category Task Templates</h3>
            {permissionsMap['task.create'] && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => {
                  setEditingType(null)
                  setIsTypeModalOpen(true)
                }}
              >
                <Plus size={14} />
                <span>Add Template</span>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {taskTypes.map((type) => (
              <div
                key={type.task_type_id}
                className="bg-surface-2 border border-border-color p-4 rounded-xl flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold">{type.name}</h4>
                  <span className="text-[10px] text-text-muted mt-0.5 block">
                    Dept: {getDepartmentName(type.department_id)}
                  </span>
                </div>
                <div className="flex items-center gap-2 select-none">
                  <Badge variant={type.status === 'Active' ? 'success' : 'neutral'}>
                    {type.status}
                  </Badge>
                  {permissionsMap['task.update'] && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingType(type)
                        setIsTypeModalOpen(true)
                      }}
                    >
                      <Settings size={12} />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: ACTING ROLES DELEGATIONS */}
      {activeTab === 'acting' && (
        <div className="space-y-4 select-text">
          <div className="flex items-center justify-between select-none">
            <h3 className="font-bold text-sm">Temporary Acting Assignments Registry</h3>
            {permissionsMap['task.acting'] && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => {
                  setEditingActing(null)
                  setIsActingModalOpen(true)
                }}
              >
                <Plus size={14} />
                <span>Delegate Role Authority</span>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actingAssignments.map((act) => (
              <div
                key={act.temporary_acting_assignment_id}
                className="bg-surface-2 border border-border-color p-4 rounded-xl flex flex-col justify-between h-[130px]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold">{getEmployeeName(act.employee_id)}</h4>
                    <span className="text-[10px] text-accent font-semibold block mt-0.5">
                      Acting {getRoleName(act.acting_role_id)}
                    </span>
                  </div>
                  <Badge
                    variant={
                      act.status === 'Active' ? 'success' : act.status === 'Expired' ? 'danger' : 'neutral'
                    }
                  >
                    {act.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border-color mt-2 select-none text-[10px] text-text-muted">
                  <span>
                    Valid: {act.start_date} to {act.end_date}
                  </span>
                  {act.status === 'Active' && permissionsMap['task.acting'] && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-error"
                      onClick={() => {
                        setExpiringAssignmentId(act.temporary_acting_assignment_id)
                        setIsExpireConfirmOpen(true)
                      }}
                    >
                      Expire Now
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OVERLAY DRAWERS & EDITOR MODALS */}
      <TaskDetailsDrawer
        isOpen={isTaskDrawerOpen}
        onClose={() => {
          setIsTaskDrawerOpen(false)
          setSelectedTask(null)
        }}
        task={selectedTask}
        employees={employees}
        departments={departments}
        taskTypes={taskTypes}
        childTasks={tasks.filter((t) => selectedTask && t.parent_task_id === selectedTask.task_id)}
        permissionsMap={permissionsMap}
      />

      <TaskEditorModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        task={editingTask}
        taskTypes={taskTypes}
        employees={employees}
        departments={departments}
        tasks={tasks}
      />

      <TaskTypeEditorModal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        taskType={editingType}
        departments={departments}
      />

      <ActingAssignmentEditorModal
        isOpen={isActingModalOpen}
        onClose={() => setIsActingModalOpen(false)}
        assignment={editingActing}
        employees={employees}
        roles={roles}
      />

      {/* Submit Daily Summary Clock Out Drawer Modal overlay */}
      <Modal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title="Submit Daily Summary & Clock Out"
        size="sm"
      >
        <div className="flex flex-col gap-4 py-2 select-text text-text">
          <p className="text-xs text-text-muted leading-relaxed">
            Please provide a brief summary of tasks finished and pending issues before checking out.
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-text-subtle">Daily Summary Log</label>
            <textarea
              value={dailySummary}
              onChange={(e) => setDailySummary(e.target.value)}
              className="w-full min-h-[80px] p-2.5 text-xs bg-surface-2 border border-border-color rounded-lg text-text focus:outline-none focus:border-accent"
              placeholder="Summary logs explanation (mandatory if you have outstanding high-priority tasks)..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-border-color select-none">
            <Button variant="outline" onClick={() => setIsCheckoutOpen(false)} disabled={isSubmittingCheckout}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCheckoutSubmit} isLoading={isSubmittingCheckout}>
              Clock Out
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={isExpireConfirmOpen}
        onClose={() => {
          setIsExpireConfirmOpen(false)
          setExpiringAssignmentId(null)
        }}
        onConfirm={handleConfirmExpireAssignment}
        title="Expire Authority Delegation"
        description="Are you sure you want to expire this acting assignment? The employee will immediately lose temporary role permissions authority."
        confirmLabel="Expire"
        variant="danger"
      />
    </div>
  )
}

// Helpers for variant mappings
function getPriorityVariant(p: string) {
  switch (p) {
    case 'Critical': return 'danger'
    case 'High': return 'warning'
    case 'Medium': return 'info'
    default: return 'success'
  }
}

function getStatusVariant(s: string) {
  switch (s) {
    case 'Closed': return 'success'
    case 'Verified': return 'success'
    case 'Completed': return 'info'
    case 'In Progress': return 'info'
    case 'On Hold': return 'warning'
    case 'Cancelled': return 'danger'
    default: return 'neutral'
  }
}

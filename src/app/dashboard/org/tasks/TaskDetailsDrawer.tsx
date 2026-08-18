'use client'

import * as React from 'react'
import {
  X,
  Play,
  Pause,
  CheckCircle,
  FileCheck,
  RotateCcw,
  UserCheck,
  Clock,
  MessageSquare,
  AlertTriangle,
  Layers,
  FolderDot
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import type { TaskRecord } from '@/repositories/TaskRepository'
import type { RawEmployee } from '@/repositories/EmployeeRepository'
import type { RawDepartment } from '@/repositories/DepartmentRepository'
import type { TaskType } from '@/repositories/TaskTypeRepository'
import {
  completeTaskAction,
  verifyTaskAction,
  closeTaskAction,
  cancelTaskAction,
  assignTaskAction,
} from './actions'

interface TaskDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  task: TaskRecord | null
  employees: RawEmployee[]
  departments: RawDepartment[]
  taskTypes: TaskType[]
  childTasks: TaskRecord[]
  permissionsMap?: Record<string, boolean>
}

export function TaskDetailsDrawer({
  isOpen,
  onClose,
  task,
  employees,
  departments,
  taskTypes,
  childTasks,
  permissionsMap = {},
}: TaskDetailsDrawerProps) {
  const toast = useToast()
  const [activeTab, setActiveTab] = React.useState<'info' | 'timeline' | 'subtasks'>('info')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  // Hold / Cancel state
  const [showHoldDialog, setShowHoldDialog] = React.useState(false)
  const [showCancelDialog, setShowCancelDialog] = React.useState(false)
  const [showVerifyDialog, setShowVerifyDialog] = React.useState(false)
  const [remarksInput, setRemarksInput] = React.useState('')
  const [verifyApproved, setVerifyApproved] = React.useState(true)

  React.useEffect(() => {
    setShowHoldDialog(false)
    setShowCancelDialog(false)
    setShowVerifyDialog(false)
    setRemarksInput('')
    setErrorMsg(null)
    setActiveTab('info')
  }, [task, isOpen])

  if (!isOpen || !task) return null

  // Helpers to resolve names
  const getEmployeeName = (id: string) => {
    const emp = employees.find((e) => e.employee_id === id)
    return emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown Employee'
  }

  const getDepartmentName = (id: string) => {
    const dept = departments.find((d) => d.department_id === id)
    return dept ? dept.name : 'Unknown Department'
  }

  const getTaskTypeName = (id: string) => {
    const type = taskTypes.find((t) => t.task_type_id === id)
    return type ? type.name : 'Unknown Task Type'
  }

  // Priority Badge variant selector
  const getPriorityVariant = (p: string) => {
    switch (p) {
      case 'Critical': return 'danger'
      case 'High': return 'warning'
      case 'Medium': return 'info'
      default: return 'success'
    }
  }

  // Status Badge variant selector
  const getStatusVariant = (s: string) => {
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

  // Quick Action triggers
  const handleStartTask = async () => {
    setIsSubmitting(true)
    setErrorMsg(null)
    // Moving from Pending/On Hold to In Progress (using completeTaskAction's wrapper status)
    const { updateTaskAction } = await import('./actions')
    const res = await updateTaskAction(task.task_id, { status: 'In Progress' })
    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', 'Task started successfully.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to start task.')
    }
  }

  const handleHoldTask = async () => {
    if (!remarksInput.trim() || remarksInput.trim().length < 5) {
      setErrorMsg('A valid reason of at least 5 characters is required in remarks.')
      return
    }
    setIsSubmitting(true)
    const { updateTaskStatusAction } = await import('./actions')
    const res = await updateTaskStatusAction(task.task_id, 'On Hold', remarksInput)
    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', 'Task put on hold.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to update task.')
    }
  }

  const handleCancelTask = async () => {
    if (!remarksInput.trim() || remarksInput.trim().length < 5) {
      setErrorMsg('A valid reason of at least 5 characters is required to cancel.')
      return
    }
    setIsSubmitting(true)
    const res = await cancelTaskAction(task.task_id, remarksInput)
    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', 'Task cancelled.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to cancel task.')
    }
  }

  const handleCompleteTask = async () => {
    setIsSubmitting(true)
    const res = await completeTaskAction(task.task_id, remarksInput || undefined)
    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', 'Task submitted for verification.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to complete task.')
    }
  }

  const handleVerifyTaskSubmit = async () => {
    if (!verifyApproved && (!remarksInput.trim() || remarksInput.trim().length < 5)) {
      setErrorMsg('A reason of at least 5 characters is required to reject verification.')
      return
    }
    setIsSubmitting(true)
    const res = await verifyTaskAction(task.task_id, verifyApproved, remarksInput)
    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', verifyApproved ? 'Task verified successfully.' : 'Verification rejected.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to complete verification.')
    }
  }

  const handleCloseTask = async () => {
    setIsSubmitting(true)
    const res = await closeTaskAction(task.task_id, remarksInput || undefined)
    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', 'Task closed.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to close task.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      {/* Drawer Body */}
      <div className="relative w-full max-w-md bg-surface border-l border-border-color shadow-2xl flex flex-col h-full z-10 select-text text-text animate-slide-left">
        {/* Sticky Header Card */}
        <div className="p-5 border-b border-border-color bg-surface-2 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-accent font-mono select-all">
              {task.task_number}
            </span>
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text p-1 hover:bg-surface rounded-lg transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
          <h2 className="text-lg font-bold tracking-tight pr-4 select-text leading-snug">
            {task.title}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1 select-none">
            <Badge variant={getPriorityVariant(task.priority)} className="uppercase text-[10px] font-bold">
              {task.priority} Priority
            </Badge>
            <Badge variant={getStatusVariant(task.status)}>
              {task.status}
            </Badge>
            {task.module && (
              <Badge variant="neutral" className="gap-1 flex items-center">
                <FolderDot size={10} />
                <span>{task.module}</span>
              </Badge>
            )}
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-border-color px-4 bg-surface-2 select-none">
          {(['info', 'timeline', 'subtasks'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer capitalize ${
                activeTab === tab
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              {tab === 'subtasks' ? `Subtasks (${childTasks.length})` : tab}
            </button>
          ))}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

          {/* TAB 1: General Info */}
          {activeTab === 'info' && (
            <div className="space-y-4 select-text">
              {task.description && (
                <div className="bg-surface-2 p-3.5 border border-border-color rounded-xl">
                  <h4 className="text-xs font-bold text-text-subtle mb-1">Description</h4>
                  <p className="text-xs text-text select-text whitespace-pre-line leading-relaxed">
                    {task.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-bold text-text-muted block mb-0.5">Task Type</span>
                  <span className="text-text font-semibold">{getTaskTypeName(task.task_type_id)}</span>
                </div>
                <div>
                  <span className="font-bold text-text-muted block mb-0.5">Target Department</span>
                  <span className="text-text font-semibold">{getDepartmentName(task.department_id)}</span>
                </div>
                <div>
                  <span className="font-bold text-text-muted block mb-0.5">Assigned To (Owner)</span>
                  <span className="text-text font-semibold">{getEmployeeName(task.assigned_to)}</span>
                </div>
                <div>
                  <span className="font-bold text-text-muted block mb-0.5">Assigned By</span>
                  <span className="text-text font-semibold">{getEmployeeName(task.assigned_by)}</span>
                </div>
                <div>
                  <span className="font-bold text-text-muted block mb-0.5">Due Date Target</span>
                  <span className="text-text font-semibold flex items-center gap-1.5">
                    <Clock size={12} className="text-accent" />
                    <span>{task.due_date}</span>
                  </span>
                </div>
                <div>
                  <span className="font-bold text-text-muted block mb-0.5">Verification Required</span>
                  <span className={`font-semibold ${task.verification_required ? 'text-accent' : 'text-text-muted'}`}>
                    {task.verification_required ? 'Yes (Manager Check)' : 'No (Direct Close)'}
                  </span>
                </div>
              </div>

              {task.remarks && (
                <div className="border-t border-border-color pt-4">
                  <h4 className="text-xs font-bold text-text-subtle mb-1 flex items-center gap-1">
                    <MessageSquare size={13} />
                    <span>Closing Remarks / Feedbacks</span>
                  </h4>
                  <p className="text-xs bg-surface-2 p-3 rounded-lg text-text leading-relaxed select-text">
                    {task.remarks}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Audit Timeline Log */}
          {activeTab === 'timeline' && (
            <div className="space-y-4 select-text">
              <div className="relative border-l-2 border-border-color pl-4 ml-2 space-y-5 py-2">
                <div className="relative">
                  <span className="absolute -left-[23px] top-0.5 bg-accent text-white p-0.5 rounded-full">
                    <Clock size={8} />
                  </span>
                  <h4 className="text-xs font-bold text-text">Task Created</h4>
                  <span className="text-[10px] text-text-muted block mt-0.5">
                    {new Date(task.created_at).toLocaleString()}
                  </span>
                </div>

                {task.completion_date && (
                  <div className="relative">
                    <span className="absolute -left-[23px] top-0.5 bg-info text-white p-0.5 rounded-full">
                      <FileCheck size={8} />
                    </span>
                    <h4 className="text-xs font-bold text-text">Submitted for Verification</h4>
                    <span className="text-[10px] text-text-muted block mt-0.5">
                      {new Date(task.completion_date).toLocaleString()}
                    </span>
                  </div>
                )}

                {task.closed_date && (
                  <div className="relative">
                    <span className="absolute -left-[23px] top-0.5 bg-success text-white p-0.5 rounded-full">
                      <CheckCircle size={8} />
                    </span>
                    <h4 className="text-xs font-bold text-text">Task Closed</h4>
                    <span className="text-[10px] text-text-muted block mt-0.5">
                      {new Date(task.closed_date).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Subtasks */}
          {activeTab === 'subtasks' && (
            <div className="space-y-3">
              {childTasks.length === 0 ? (
                <div className="text-center py-6 text-text-muted select-none">
                  <Layers className="mx-auto mb-2 opacity-30" size={24} />
                  <p className="text-xs">No subtasks assigned for this card.</p>
                </div>
              ) : (
                <div className="space-y-2 select-text">
                  {childTasks.map((t) => (
                    <div
                      key={t.task_id}
                      className="bg-surface-2 border border-border-color rounded-xl p-3 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-accent font-mono">{t.task_number}</span>
                        <Badge variant={getStatusVariant(t.status)} className="scale-90 origin-right">
                          {t.status}
                        </Badge>
                      </div>
                      <h5 className="text-xs font-bold leading-tight">{t.title}</h5>
                      <span className="text-[10px] text-text-muted">
                        Assignee: {getEmployeeName(t.assigned_to)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Conditional Workflow Action Panels */}
          {showHoldDialog && (
            <div className="border border-warning bg-warning-subtle/5 p-4 rounded-xl space-y-3 select-text">
              <h4 className="text-xs font-bold text-warning flex items-center gap-1">
                <AlertTriangle size={14} />
                <span>Move Task to On Hold</span>
              </h4>
              <textarea
                value={remarksInput}
                onChange={(e) => setRemarksInput(e.target.value)}
                className="w-full min-h-[60px] text-xs px-2.5 py-1.5 bg-surface border border-border-color rounded-lg text-text focus:outline-none focus:border-warning"
                placeholder="Required remarks explaining why work is paused (min 5 chars)..."
              />
              <div className="flex justify-end gap-2 select-none">
                <Button variant="outline" size="sm" onClick={() => setShowHoldDialog(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={handleHoldTask} isLoading={isSubmitting}>
                  Confirm Hold
                </Button>
              </div>
            </div>
          )}

          {showCancelDialog && (
            <div className="border border-error bg-error-subtle/5 p-4 rounded-xl space-y-3 select-text">
              <h4 className="text-xs font-bold text-error flex items-center gap-1">
                <AlertTriangle size={14} />
                <span>Cancel Task Execution</span>
              </h4>
              <textarea
                value={remarksInput}
                onChange={(e) => setRemarksInput(e.target.value)}
                className="w-full min-h-[60px] text-xs px-2.5 py-1.5 bg-surface border border-border-color rounded-lg text-text focus:outline-none focus:border-error"
                placeholder="Enter validation remarks explaining cancellation (min 5 chars)..."
              />
              <div className="flex justify-end gap-2 select-none">
                <Button variant="outline" size="sm" onClick={() => setShowCancelDialog(false)}>
                  Cancel
                </Button>
                <Button variant="ghost" size="sm" className="text-error hover:bg-error-subtle" onClick={handleCancelTask} isLoading={isSubmitting}>
                  Confirm Cancel
                </Button>
              </div>
            </div>
          )}

          {showVerifyDialog && (
            <div className="border border-accent bg-accent/5 p-4 rounded-xl space-y-3 select-text">
              <h4 className="text-xs font-bold text-accent flex items-center gap-1">
                <UserCheck size={14} />
                <span>Verification Decision Queue</span>
              </h4>
              <div className="flex items-center gap-4 select-none">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold">
                  <input
                    type="radio"
                    checked={verifyApproved === true}
                    onChange={() => setVerifyApproved(true)}
                  />
                  <span>Approve & Verify</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold">
                  <input
                    type="radio"
                    checked={verifyApproved === false}
                    onChange={() => setVerifyApproved(false)}
                  />
                  <span className="text-error font-semibold">Reject Verification</span>
                </label>
              </div>
              <textarea
                value={remarksInput}
                onChange={(e) => setRemarksInput(e.target.value)}
                className="w-full min-h-[60px] text-xs px-2.5 py-1.5 bg-surface border border-border-color rounded-lg text-text focus:outline-none focus:border-accent"
                placeholder={verifyApproved ? 'Review remarks (optional)...' : 'Remarks detailing reasons for rejection (min 5 chars)...'}
              />
              <div className="flex justify-end gap-2 select-none">
                <Button variant="outline" size="sm" onClick={() => setShowVerifyDialog(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={handleVerifyTaskSubmit} isLoading={isSubmitting}>
                  Submit Decision
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Quick Action controls */}
        {!showHoldDialog && !showCancelDialog && !showVerifyDialog && (
          <div className="p-4 border-t border-border-color bg-surface-2 flex flex-col gap-2 select-none">
            {/* Employee operations */}
            {task.status === 'Pending' && (
              <Button variant="primary" className="gap-1.5" onClick={handleStartTask} isLoading={isSubmitting}>
                <Play size={14} />
                <span>Start Task</span>
              </Button>
            )}

            {task.status === 'In Progress' && (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="gap-1.5" onClick={() => setShowHoldDialog(true)}>
                  <Pause size={14} />
                  <span>Pause (On Hold)</span>
                </Button>
                <Button variant="primary" className="gap-1.5" onClick={handleCompleteTask} isLoading={isSubmitting}>
                  <CheckCircle size={14} />
                  <span>Complete</span>
                </Button>
              </div>
            )}

            {task.status === 'On Hold' && (
              <Button variant="primary" className="gap-1.5" onClick={handleStartTask} isLoading={isSubmitting}>
                <Play size={14} />
                <span>Resume Task</span>
              </Button>
            )}

            {/* Manager verification queue trigger */}
            {task.status === 'Completed' && permissionsMap['task.verify'] && (
              <Button variant="primary" className="gap-1.5" onClick={() => { setShowVerifyDialog(true); setRemarksInput(''); }}>
                <UserCheck size={14} />
                <span>Review & Verify Deliverable</span>
              </Button>
            )}

            {/* Close trigger (either directly after verified or manager direct close capability) */}
            {task.status === 'Verified' && permissionsMap['task.close'] && (
              <Button variant="primary" className="gap-1.5" onClick={handleCloseTask} isLoading={isSubmitting}>
                <FileCheck size={14} />
                <span>Close Task</span>
              </Button>
            )}

            {/* Standard cancel capability (for active tasks) */}
            {['Pending', 'In Progress', 'On Hold'].includes(task.status) && permissionsMap['task.cancel'] && (
              <Button variant="ghost" className="text-error hover:bg-error-subtle gap-1.5 mt-1" onClick={() => setShowCancelDialog(true)}>
                <X size={14} />
                <span>Cancel Task</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

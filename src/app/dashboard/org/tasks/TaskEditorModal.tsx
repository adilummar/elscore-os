'use client'

import * as React from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import type { TaskRecord } from '@/repositories/TaskRepository'
import type { TaskType } from '@/repositories/TaskTypeRepository'
import type { TemporaryActingAssignmentRecord } from '@/repositories/TemporaryActingAssignmentRepository'
import type { RawEmployee } from '@/repositories/EmployeeRepository'
import type { RawDepartment } from '@/repositories/DepartmentRepository'
import type { RawRole } from '@/repositories/RoleRepository'
import {
  createTaskAction,
  updateTaskAction,
  createTaskTypeAction,
  updateTaskTypeAction,
  createActingAssignmentAction,
  updateActingAssignmentAction,
} from './actions'

// =====================================================================
// 1. Task Editor Modal
// =====================================================================

interface TaskEditorModalProps {
  isOpen: boolean
  onClose: () => void
  task: TaskRecord | null
  taskTypes: TaskType[]
  employees: RawEmployee[]
  departments: RawDepartment[]
  tasks: TaskRecord[]
}

export function TaskEditorModal({
  isOpen,
  onClose,
  task,
  taskTypes,
  employees,
  departments,
  tasks,
}: TaskEditorModalProps) {
  const toast = useToast()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  // Form states
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [taskTypeId, setTaskTypeId] = React.useState('')
  const [departmentId, setDepartmentId] = React.useState('')
  const [assignedTo, setAssignedTo] = React.useState('')
  const [priority, setPriority] = React.useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium')
  const [dueDate, setDueDate] = React.useState('')
  const [verificationRequired, setVerificationRequired] = React.useState(false)
  const [parentTaskId, setParentTaskId] = React.useState('')
  const [module, setModule] = React.useState('')

  React.useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setTaskTypeId(task.task_type_id)
      setDepartmentId(task.department_id)
      setAssignedTo(task.assigned_to)
      setPriority(task.priority as any)
      setDueDate(task.due_date)
      setVerificationRequired(task.verification_required)
      setParentTaskId(task.parent_task_id || '')
      setModule(task.module || '')
    } else {
      setTitle('')
      setDescription('')
      setTaskTypeId(taskTypes[0]?.task_type_id || '')
      setDepartmentId(departments[0]?.department_id || '')
      setAssignedTo(employees[0]?.employee_id || '')
      setPriority('Medium')
      setDueDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]) // Tomorrow
      setVerificationRequired(false)
      setParentTaskId('')
      setModule('Operations')
    }
    setErrorMsg(null)
  }, [task, isOpen, taskTypes, employees, departments])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg(null)

    const payload = {
      title,
      description: description || null,
      task_type_id: taskTypeId,
      department_id: departmentId,
      assigned_to: assignedTo,
      priority,
      due_date: dueDate,
      verification_required: verificationRequired,
      parent_task_id: parentTaskId || null,
      module: module || null,
    }

    let res
    if (task) {
      res = await updateTaskAction(task.task_id, payload)
    } else {
      res = await createTaskAction(payload)
    }

    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', task ? 'Task updated successfully.' : 'Task created successfully.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to submit task.')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit Task Card' : 'Create Task Card'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2 select-text text-text">
        {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

        <Input
          label="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Call lead back"
          required
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-text-subtle">Task Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full min-h-[80px] px-3 py-2 text-sm bg-surface-2 border border-border-color rounded-lg text-text focus:outline-none focus:border-accent"
            placeholder="Add detailed task instructions..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Task Type Template"
            value={taskTypeId}
            onChange={(e) => setTaskTypeId(e.target.value)}
            required
          >
            {taskTypes.map((t) => (
              <option key={t.task_type_id} value={t.task_type_id}>
                {t.name}
              </option>
            ))}
          </Select>

          <Select
            label="Priority Level"
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            required
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Owner / Assignee"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            required
          >
            {employees.map((emp) => {
              const workload = tasks.filter(t => t.assigned_to === emp.employee_id && ['Pending', 'In Progress', 'On Hold'].includes(t.status)).length
              return (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.first_name} {emp.last_name} (Active Workload: {workload})
                </option>
              )
            })}
          </Select>

          <Select
            label="Department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            required
          >
            {departments.map((d) => (
              <option key={d.department_id} value={d.department_id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />

          <Select
            label="Target Module"
            value={module}
            onChange={(e) => setModule(e.target.value)}
          >
            <option value="Operations">Operations</option>
            <option value="Sales">Sales</option>
            <option value="Academic">Academic</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
          </Select>
        </div>

        <Select
          label="Parent Task (for Sub-Tasks division)"
          value={parentTaskId}
          onChange={(e) => setParentTaskId(e.target.value)}
        >
          <option value="">None (Standalone Parent Task)</option>
          {tasks
            .filter((t) => !task || t.task_id !== task.task_id)
            .map((t) => (
              <option key={t.task_id} value={t.task_id}>
                {t.task_number}: {t.title}
              </option>
            ))}
        </Select>

        <label className="flex items-center gap-2 cursor-pointer py-1.5 select-none">
          <input
            type="checkbox"
            checked={verificationRequired}
            onChange={(e) => setVerificationRequired(e.target.checked)}
            className="rounded border-border-color bg-surface-2 text-accent focus:ring-accent"
          />
          <span className="text-xs font-bold text-text-subtle">
            Requires Manager Verification before final closing
          </span>
        </label>

        <div className="flex justify-end gap-3 pt-3 border-t border-border-color select-none">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {task ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// =====================================================================
// 2. Task Type Editor Modal
// =====================================================================

interface TaskTypeEditorModalProps {
  isOpen: boolean
  onClose: () => void
  taskType: TaskType | null
  departments: RawDepartment[]
}

export function TaskTypeEditorModal({
  isOpen,
  onClose,
  taskType,
  departments,
}: TaskTypeEditorModalProps) {
  const toast = useToast()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  const [name, setName] = React.useState('')
  const [departmentId, setDepartmentId] = React.useState('')
  const [status, setStatus] = React.useState<'Active' | 'Inactive'>('Active')

  React.useEffect(() => {
    if (taskType) {
      setName(taskType.name)
      setDepartmentId(taskType.department_id)
      setStatus(taskType.status as any)
    } else {
      setName('')
      setDepartmentId(departments[0]?.department_id || '')
      setStatus('Active')
    }
    setErrorMsg(null)
  }, [taskType, isOpen, departments])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg(null)

    const payload = {
      name,
      department_id: departmentId,
      status,
    }

    let res
    if (taskType) {
      res = await updateTaskTypeAction(taskType.task_type_id, payload)
    } else {
      res = await createTaskTypeAction(payload)
    }

    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', taskType ? 'Template updated.' : 'Template registered.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to submit task type.')
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={taskType ? 'Edit Task Type Template' : 'Create Task Type Template'}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2 select-text text-text">
        {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

        <Input
          label="Category/Template Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Lead Verification Call"
          required
        />

        <Select
          label="Department Target"
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          required
        >
          {departments.map((d) => (
            <option key={d.department_id} value={d.department_id}>
              {d.name}
            </option>
          ))}
        </Select>

        {taskType && (
          <Select
            label="Template Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            required
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </Select>
        )}

        <div className="flex justify-end gap-3 pt-3 border-t border-border-color select-none">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Save Template
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// =====================================================================
// 3. Temporary Acting Assignment Editor Modal
// =====================================================================

interface ActingAssignmentEditorModalProps {
  isOpen: boolean
  onClose: () => void
  assignment: TemporaryActingAssignmentRecord | null
  employees: RawEmployee[]
  roles: RawRole[]
}

export function ActingAssignmentEditorModal({
  isOpen,
  onClose,
  assignment,
  employees,
  roles,
}: ActingAssignmentEditorModalProps) {
  const toast = useToast()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  const [employeeId, setEmployeeId] = React.useState('')
  const [actingRoleId, setActingRoleId] = React.useState('')
  const [startDate, setStartDate] = React.useState('')
  const [endDate, setEndDate] = React.useState('')
  const [status, setStatus] = React.useState<'Active' | 'Inactive'>('Active')

  React.useEffect(() => {
    if (assignment) {
      setEmployeeId(assignment.employee_id)
      setActingRoleId(assignment.acting_role_id)
      setStartDate(assignment.start_date)
      setEndDate(assignment.end_date)
      setStatus(assignment.status as any)
    } else {
      setEmployeeId(employees[0]?.employee_id || '')
      setActingRoleId(roles[0]?.role_id || '')
      setStartDate(new Date().toISOString().split('T')[0])
      setEndDate(new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0]) // 1 week duration
      setStatus('Active')
    }
    setErrorMsg(null)
  }, [assignment, isOpen, employees, roles])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg(null)

    const payload = {
      employee_id: employeeId,
      acting_role_id: actingRoleId,
      start_date: startDate,
      end_date: endDate,
      status,
    }

    let res
    if (assignment) {
      res = await updateActingAssignmentAction(assignment.temporary_acting_assignment_id, payload)
    } else {
      res = await createActingAssignmentAction(payload)
    }

    setIsSubmitting(false)
    if (res.success) {
      toast.success('Success', assignment ? 'Assignment configurations saved.' : 'Acting role delegated successfully.')
      onClose()
    } else {
      setErrorMsg(res.error || 'Failed to submit configuration.')
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={assignment ? 'Edit Temporary Acting Assignment' : 'Delegate Temporary Acting Role'}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2 select-text text-text">
        {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

        <Select
          label="Delegated Employee"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          required
          disabled={assignment !== null}
        >
          {employees.map((emp) => (
            <option key={emp.employee_id} value={emp.employee_id}>
              {emp.first_name} {emp.last_name}
            </option>
          ))}
        </Select>

        <Select
          label="Acting Role Authority"
          value={actingRoleId}
          onChange={(e) => setActingRoleId(e.target.value)}
          required
        >
          {roles.map((r) => (
            <option key={r.role_id} value={r.role_id}>
              {r.name}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />

          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>

        {assignment && (
          <Select
            label="Assignment Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            required
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Expired">Expired</option>
          </Select>
        )}

        <div className="flex justify-end gap-3 pt-3 border-t border-border-color select-none">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Confirm Delegation
          </Button>
        </div>
      </form>
    </Modal>
  )
}

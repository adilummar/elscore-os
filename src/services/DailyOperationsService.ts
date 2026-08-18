import { TaskTypeRepository, type TaskTypeInsert, type TaskType } from '@/repositories/TaskTypeRepository'
import { TaskRepository, type TaskInsert, type TaskRecord } from '@/repositories/TaskRepository'
import { TemporaryActingAssignmentRepository, type TemporaryActingAssignmentInsert, type TemporaryActingAssignmentRecord } from '@/repositories/TemporaryActingAssignmentRepository'
import { AttendanceRepository } from '@/repositories/AttendanceRepository'
import { AvailabilityRepository } from '@/repositories/AvailabilityRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import prisma from '@/lib/db/prisma'

export class DailyOperationsService {
  // =====================================================================
  // Task Type Management
  // =====================================================================

  /**
   * Creates a new task type after validating that the name is unique within the department.
   */
  static async createTaskType(data: TaskTypeInsert, performerId?: string): Promise<TaskType> {
    const existing = await TaskTypeRepository.getTaskTypeByNameAndDepartment(data.name, data.department_id)
    if (existing) {
      throw new Error(`Task type name "${data.name}" already exists in this department.`)
    }
    const taskType = await TaskTypeRepository.createTaskType(data)

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'task_type',
          entityId: taskType.task_type_id,
          action: PlatformEvents.TASK_TYPE_CREATED,
          performedBy: performerId,
          departmentId: data.department_id,
        },
        timeline: {
          entityName: 'TaskType',
          entityId: taskType.task_type_id,
          action: `Created task type "${taskType.name}"`,
          performedBy: performerId,
          departmentId: data.department_id,
        }
      })
    }

    return taskType
  }

  /**
   * Updates an existing task type.
   */
  static async updateTaskType(
    taskTypeId: string,
    data: Partial<TaskTypeInsert>,
    performerId?: string
  ): Promise<TaskType> {
    const existing = await TaskTypeRepository.getTaskTypeById(taskTypeId)
    if (!existing) {
      throw new Error('Task type not found.')
    }
    const updated = await TaskTypeRepository.updateTaskType(taskTypeId, data)

    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'task_type',
          entityId: taskTypeId,
          action: PlatformEvents.TASK_TYPE_UPDATED,
          performedBy: performerId,
          departmentId: updated.department_id,
        },
        timeline: {
          entityName: 'TaskType',
          entityId: taskTypeId,
          action: `Updated task type "${updated.name}" details`,
          performedBy: performerId,
          departmentId: updated.department_id,
        }
      })
    }
    return updated
  }

  /**
   * Archives a task type.
   */
  static async archiveTaskType(taskTypeId: string, performerId?: string): Promise<TaskType> {
    const existing = await TaskTypeRepository.getTaskTypeById(taskTypeId)
    if (!existing) {
      throw new Error('Task type not found.')
    }
    const updated = await TaskTypeRepository.updateTaskType(taskTypeId, { status: 'Archived' })

    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'task_type',
          entityId: taskTypeId,
          action: PlatformEvents.TASK_TYPE_ARCHIVED,
          performedBy: performerId,
          departmentId: updated.department_id,
        },
        timeline: {
          entityName: 'TaskType',
          entityId: taskTypeId,
          action: `Archived task type "${updated.name}"`,
          performedBy: performerId,
          departmentId: updated.department_id,
        }
      })
    }
    return updated
  }

  // =====================================================================
  // Task Management & Lifecycle Transitions
  // =====================================================================

  /**
   * Creates a new task card.
   */
  static async createTask(data: TaskInsert, performerId?: string): Promise<TaskRecord> {
    const task = await TaskRepository.createTask(data)

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'task',
          entityId: task.task_id,
          action: PlatformEvents.TASK_CREATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Task',
          entityId: task.task_id,
          action: `Created task "${task.title}"`,
          performedBy: performerId,
        },
        notifications: data.assigned_to ? [
          {
            title: 'New Task Assigned',
            message: `You have been assigned a new task: "${task.title}".`,
            category: 'Task',
            priority: data.priority === 'Critical' ? 'Critical' : (data.priority === 'High' ? 'High' : 'Normal'),
            relatedModule: 'Operations',
            relatedEntityId: task.task_id,
            createdBy: performerId,
            recipients: [data.assigned_to],
          }
        ] : []
      })
    }

    return task
  }

  /**
   * Updates an existing task's parameters (general update).
   */
  static async updateTask(
    taskId: string,
    data: Partial<TaskInsert>,
    performerId?: string
  ): Promise<TaskRecord> {
    const existing = await TaskRepository.getTaskById(taskId)
    if (!existing) {
      throw new Error('Task not found.')
    }
    const updated = await TaskRepository.updateTask(taskId, data)

    if (performerId) {
      let notificationList: any[] = []
      if (data.assigned_to && data.assigned_to !== existing.assigned_to) {
        notificationList.push({
          title: 'Task Assigned',
          message: `You have been assigned a task: "${updated.title}".`,
          category: 'Task',
          priority: updated.priority === 'Critical' ? 'Critical' : (updated.priority === 'High' ? 'High' : 'Normal'),
          relatedModule: 'Operations',
          relatedEntityId: taskId,
          createdBy: performerId,
          recipients: [data.assigned_to],
        })
      }

      EventBus.emit({
        audit: {
          entityName: 'task',
          entityId: taskId,
          action: PlatformEvents.TASK_UPDATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Task',
          entityId: taskId,
          action: `Updated task details for "${updated.title}"`,
          performedBy: performerId,
        },
        notifications: notificationList
      })
    }
    return updated
  }

  /**
   * Executes task state machine status transitions with strict rules.
   */
  static async updateTaskStatus(
    taskId: string,
    newStatus: 'Pending' | 'In Progress' | 'On Hold' | 'Completed' | 'Verified' | 'Closed' | 'Cancelled',
    remarks?: string,
    performerId?: string
  ): Promise<TaskRecord> {
    const task = await TaskRepository.getTaskById(taskId)
    if (!task) {
      throw new Error(`Task with ID ${taskId} not found.`)
    }

    const currentStatus = task.status

    if (currentStatus === 'Closed') {
      throw new Error('A Closed task is final and immutable. Changes are prohibited.')
    }
    if (currentStatus === 'Cancelled') {
      throw new Error('A Cancelled task is final and cannot be modified.')
    }

    // Validate state machine transitions
    if (currentStatus === 'Pending' && !['In Progress', 'Cancelled'].includes(newStatus)) {
      throw new Error(`Invalid transition from Pending to ${newStatus}. Must transition to In Progress or Cancelled.`)
    }
    if (currentStatus === 'In Progress' && !['On Hold', 'Completed', 'Cancelled'].includes(newStatus)) {
      throw new Error(`Invalid transition from In Progress to ${newStatus}. Must transition to On Hold, Completed, or Cancelled.`)
    }
    if (currentStatus === 'On Hold' && !['In Progress', 'Cancelled'].includes(newStatus)) {
      throw new Error(`Invalid transition from On Hold to ${newStatus}. Must transition back to In Progress or Cancelled.`)
    }
    if (currentStatus === 'Completed' && !['In Progress', 'Verified', 'Closed'].includes(newStatus)) {
      throw new Error(`Invalid transition from Completed to ${newStatus}. Must transition to In Progress (rejection), Verified, or Closed.`)
    }
    if (currentStatus === 'Verified' && newStatus !== 'Closed') {
      throw new Error(`Invalid transition from Verified to ${newStatus}. Must transition to Closed.`)
    }

    // Enforce remarks validation on Hold or Cancel
    if (['On Hold', 'Cancelled'].includes(newStatus)) {
      if (!remarks || remarks.trim().length < 5) {
        throw new Error(`A valid reason of at least 5 characters is required in remarks to put task ${newStatus}.`)
      }
    }

    const updates: Partial<TaskRecord> = { status: newStatus }
    if (remarks !== undefined) {
      updates.remarks = remarks
    }

    // Handle timestamps
    const now = new Date()
    if (newStatus === 'Completed') {
      updates.completion_date = now
    }
    if (newStatus === 'Closed' || (newStatus === 'Verified' && !task.verification_required)) {
      updates.closed_date = now
    }

    const updatedTask = await TaskRepository.updateTask(taskId, updates)

    // Emit Events
    if (performerId) {
      let notificationList: any[] = []

      // If status changed to Completed, notify supervisor/manager of assignee
      if (newStatus === 'Completed' && task.assigned_to) {
        const relationship = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(task.assigned_to)
        if (relationship?.manager_id) {
          notificationList.push({
            title: 'Task Completed',
            message: `Task "${task.title}" has been marked Completed by employee.`,
            category: 'Approval',
            priority: 'High',
            relatedModule: 'Operations',
            relatedEntityId: taskId,
            createdBy: performerId,
            recipients: [relationship.manager_id],
          })
        }
      }

      EventBus.emit({
        audit: {
          entityName: 'task',
          entityId: taskId,
          action: PlatformEvents.TASK_STATUS_CHANGED,
          performedBy: performerId,
          remarks: `Transitioned task status from ${currentStatus} to ${newStatus}. remarks: ${remarks || 'None'}`,
        },
        timeline: {
          entityName: 'Task',
          entityId: taskId,
          action: `Changed task status to "${newStatus}"`,
          performedBy: performerId,
        },
        notifications: notificationList,
      })
    }

    return updatedTask
  }

  /**
   * Reassigns task to a new assignee.
   */
  static async reassignTask(taskId: string, newAssigneeId: string, performerId?: string): Promise<TaskRecord> {
    const task = await TaskRepository.getTaskById(taskId)
    if (!task) {
      throw new Error(`Task with ID ${taskId} not found.`)
    }
    if (['Closed', 'Cancelled'].includes(task.status)) {
      throw new Error(`Cannot reassign a ${task.status} task.`)
    }
    const updatedTask = await TaskRepository.updateTask(taskId, { assigned_to: newAssigneeId })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'task',
          entityId: taskId,
          action: PlatformEvents.TASK_ASSIGNED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Task',
          entityId: taskId,
          action: `Reassigned task assignee to employee`,
          performedBy: performerId,
        },
        notifications: [
          {
            title: 'Task Assigned',
            message: `You have been reassigned the task: "${task.title}".`,
            category: 'Task',
            priority: task.priority === 'Critical' ? 'Critical' : (task.priority === 'High' ? 'High' : 'Normal'),
            relatedModule: 'Operations',
            relatedEntityId: taskId,
            createdBy: performerId,
            recipients: [newAssigneeId],
          }
        ]
      })
    }

    return updatedTask
  }

  /**
   * Performs verification validation workflows by managers.
   */
  static async verifyTask(
    taskId: string,
    approve: boolean,
    feedback?: string,
    performerId?: string
  ): Promise<TaskRecord> {
    const task = await TaskRepository.getTaskById(taskId)
    if (!task) {
      throw new Error(`Task with ID ${taskId} not found.`)
    }
    if (task.status !== 'Completed') {
      throw new Error('Only Completed tasks can be verified.')
    }

    let updatedTask: TaskRecord
    if (approve) {
      const nextStatus = task.verification_required ? 'Verified' : 'Closed'
      const updates: any = { status: nextStatus }
      if (feedback) {
        updates.remarks = feedback
      }
      updates.closed_date = new Date().toISOString()
      updatedTask = await TaskRepository.updateTask(taskId, updates)
    } else {
      // Revert to In Progress if rejected
      if (!feedback || feedback.trim().length < 5) {
        throw new Error('A reason of at least 5 characters is required to reject verification.')
      }
      updatedTask = await TaskRepository.updateTask(taskId, {
        status: 'In Progress',
        remarks: `[Rejected] ${feedback}`,
      })
    }

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'task',
          entityId: taskId,
          action: PlatformEvents.TASK_VERIFIED,
          performedBy: performerId,
          remarks: approve ? `Approved task completion. Feedback: ${feedback || 'None'}` : `Rejected task completion. Feedback: ${feedback}`,
        },
        timeline: {
          entityName: 'Task',
          entityId: taskId,
          action: approve ? `Verified task completion` : `Rejected task verification (Reverted to In Progress)`,
          performedBy: performerId,
        },
        notifications: task.assigned_to ? [
          {
            title: approve ? 'Task Verified' : 'Task Verification Rejected',
            message: approve ? `Your task "${task.title}" has been verified.` : `Your task verification was rejected: "${feedback}".`,
            category: 'Task',
            priority: approve ? 'Normal' : 'High',
            relatedModule: 'Operations',
            relatedEntityId: taskId,
            createdBy: performerId,
            recipients: [task.assigned_to],
          }
        ] : []
      })
    }

    return updatedTask
  }

  // =====================================================================
  // Temporary Acting Assignment Management
  // =====================================================================

  /**
   * Creates a new temporary acting assignment configuration.
   */
  static async createActingAssignment(data: TemporaryActingAssignmentInsert): Promise<TemporaryActingAssignmentRecord> {
    const start = new Date(data.start_date)
    const end = new Date(data.end_date)
    if (end < start) {
      throw new Error('End date cannot be before start date.')
    }
    return await TemporaryActingAssignmentRepository.createAssignment(data)
  }

  /**
   * Updates an existing acting assignment.
   */
  static async updateActingAssignment(
    assignmentId: string,
    data: Partial<TemporaryActingAssignmentInsert>,
    performerId?: string
  ): Promise<TemporaryActingAssignmentRecord> {
    const existing = await TemporaryActingAssignmentRepository.getAssignmentById(assignmentId)
    if (!existing) {
      throw new Error('Temporary acting assignment not found.')
    }
    const updated = await TemporaryActingAssignmentRepository.updateAssignment(assignmentId, data)

    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'temporary_acting_assignment',
          entityId: assignmentId,
          action: PlatformEvents.TEMPORARY_ACTING_ASSIGNMENT_UPDATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Task',
          entityId: assignmentId,
          action: `Updated acting assignment details for employee`,
          performedBy: performerId,
        }
      })
    }
    return updated
  }

  /**
   * Archives/Expires an acting assignment.
   */
  static async archiveActingAssignment(assignmentId: string, performerId?: string): Promise<TemporaryActingAssignmentRecord> {
    const existing = await TemporaryActingAssignmentRepository.getAssignmentById(assignmentId)
    if (!existing) {
      throw new Error('Temporary acting assignment not found.')
    }
    const updated = await TemporaryActingAssignmentRepository.updateAssignment(assignmentId, { status: 'Expired' })

    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'temporary_acting_assignment',
          entityId: assignmentId,
          action: PlatformEvents.TEMPORARY_ACTING_ASSIGNMENT_EXPIRED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Task',
          entityId: assignmentId,
          action: `Archived/Expired acting assignment for employee`,
          performedBy: performerId,
        }
      })
    }
    return updated
  }

  /**
   * Iterates acting assignments configurations and expires elapsed dates.
   */
  static async checkAndExpireActingAssignments(): Promise<number> {
    const assignments = await TemporaryActingAssignmentRepository.listAllAssignments()
    const today = new Date().toISOString().split('T')[0]
    let expiredCount = 0

    for (const record of assignments) {
      if (record.status === 'Active' && record.end_date < today) {
        await TemporaryActingAssignmentRepository.updateAssignment(record.temporary_acting_assignment_id, {
          status: 'Expired',
        })
        expiredCount++
      }
    }
    return expiredCount;
  }

  // =====================================================================
  // Daily Objectives & Operations (New)
  // =====================================================================

  /**
   * Submits/saves daily objectives for an employee for a specific date.
   */
  static async submitDailyObjectives(
    employeeId: string,
    objectivesList: Array<{ id: number; title: string; done: boolean }>,
    workDateStr?: string
  ): Promise<any> {
    const targetDate = workDateStr || new Date().toISOString().split('T')[0]

    // Check if all objectives are done to determine status
    const allDone = objectivesList.length > 0 && objectivesList.every(o => o.done)
    const status = allDone ? 'Completed' : 'Pending'

    const record = await prisma.daily_objective.upsert({
      where: {
        employee_id_work_date: {
          employee_id: employeeId,
          work_date: targetDate
        }
      },
      update: {
        objectives: objectivesList,
        status,
        updated_at: new Date()
      },
      create: {
        employee_id: employeeId,
        work_date: targetDate,
        objectives: objectivesList,
        status
      }
    })

    return record
  }

  /**
   * Fetches daily objectives configuration for an employee on a target date.
   */
  static async getDailyObjectives(employeeId: string, workDateStr?: string): Promise<any> {
    const targetDate = workDateStr || new Date().toISOString().split('T')[0]
    const record = await prisma.daily_objective.findUnique({
      where: {
        employee_id_work_date: {
          employee_id: employeeId,
          work_date: targetDate
        }
      }
    })

    return record
  }

  // =====================================================================
  // Daily Operations / Checkout Verification Integration
  // =====================================================================

  /**
   * Asserts checkout readiness.
   * If employee has outstanding High/Critical priority tasks or pending daily objectives, daily summary is mandatory.
   */
  static async verifyCheckoutReadiness(
    employeeId: string,
    summaryText?: string
  ): Promise<{ canCheckOut: boolean; unfinishedCount: number }> {
    const tasks = await TaskRepository.listTasksByAssignee(employeeId)
    
    // Filter outstanding High or Critical priority tasks
    const unfinishedCriticalTasks = tasks.filter(task => {
      const isOutstanding = !['Completed', 'Verified', 'Closed', 'Cancelled'].includes(task.status)
      const isHighPriority = ['High', 'Critical'].includes(task.priority)
      return isOutstanding && isHighPriority
    })

    // Fetch today's objectives
    const objectives = await this.getDailyObjectives(employeeId)
    const hasUnfinishedObjectives = objectives && objectives.status !== 'Completed'

    if (unfinishedCriticalTasks.length > 0 || hasUnfinishedObjectives) {
      if (!summaryText || summaryText.trim().length < 10) {
        throw new Error(
          `You have unfinished work or objectives. A daily summary explanation of at least 10 characters is mandatory before checkout.`
        )
      }
    }

    return {
      canCheckOut: true,
      unfinishedCount: unfinishedCriticalTasks.length,
    }
  }

  /**
   * Coordinates checkout execution transaction, updating attendance, summaries, and check out status.
   */
  static async executeCheckout(
    attendanceId: string,
    employeeId: string,
    summaryText?: string
  ): Promise<any> {
    // 1. Verify checkout readiness constraint first
    await this.verifyCheckoutReadiness(employeeId, summaryText)

    // 2. Perform checkout update via AttendanceRepository
    const nowStr = new Date().toISOString()
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error(`Attendance session with ID ${attendanceId} not found.`)
    }

    const checkIn = record.check_in_at ? new Date(record.check_in_at).getTime() : 0
    const checkOut = new Date(nowStr).getTime()
    const rawDiff = Math.max(0, Math.floor((checkOut - checkIn) / 60000))
    const breakMin = record.break_minutes || 0
    const workMin = Math.max(0, rawDiff - breakMin)

    // Check early departure relative to schedule template (if assigned)
    // We orchestrate and let repo update
    const updates = {
      check_out_at: nowStr,
      working_minutes: workMin,
      attendance_status: 'Checked Out' as any,
      remarks: summaryText || record.remarks,
    }

    const updatedRecord = await AttendanceRepository.update(attendanceId, updates)

    // Emit Events
    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: PlatformEvents.ATTENDANCE_CHECKED_OUT,
        performedBy: employeeId,
        remarks: summaryText ? `Checkout summary: ${summaryText}` : undefined,
      },
      timeline: {
        entityName: 'Attendance',
        entityId: attendanceId,
        action: `Checked Out (Shift: ${workMin} mins, Summary: ${summaryText || 'None'})`,
        performedBy: employeeId,
      }
    })

    return updatedRecord
  }

  /**
   * Allows manager to review and verify employee checkout sessions.
   */
  static async managerReviewCheckout(
    attendanceId: string,
    reviewerId: string,
    status: 'Approved' | 'Rejected',
    feedback?: string
  ): Promise<any> {
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error(`Attendance session with ID ${attendanceId} not found.`)
    }

    const updates = {
      corrected_by: reviewerId,
      remarks: feedback ? `[Review: ${status}] ${feedback}` : `[Review: ${status}]`,
    }

    const updatedRecord = await AttendanceRepository.update(attendanceId, updates)

    // Emit Events
    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: PlatformEvents.ATTENDANCE_CHECKED_OUT,
        performedBy: reviewerId,
        remarks: `Manager review completed: ${status}. Feedback: ${feedback || 'None'}`,
      },
      timeline: {
        entityName: 'Attendance',
        entityId: attendanceId,
        action: `Manager reviewed checkout: ${status}`,
        performedBy: reviewerId,
      }
    })

    return updatedRecord
  }
}

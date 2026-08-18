'use server'

import { revalidatePath } from 'next/cache'
import { verifyAuth } from '@/lib/supabase/server'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { DailyOperationsService } from '@/services/DailyOperationsService'
import {
  taskTypeSchema,
  taskSchema,
  temporaryActingAssignmentSchema,
} from '@/lib/validation/task.schema'


// =====================================================================
// Task Type Actions
// =====================================================================

export async function createTaskTypeAction(input: any) {
  try {
    await verifyAuth()
    await verifyPermission('task.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = taskTypeSchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid task type inputs.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.createTaskType(validation.data, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create task type.' }
  }
}

export async function updateTaskTypeAction(taskTypeId: string, input: any) {
  try {
    await verifyAuth()
    await verifyPermission('task.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = taskTypeSchema.partial().safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid task type updates.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateTaskType(taskTypeId, validation.data, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update task type.' }
  }
}

export async function archiveTaskTypeAction(taskTypeId: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.archiveTaskType(taskTypeId, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive task type.' }
  }
}

// =====================================================================
// Task Actions
// =====================================================================

export async function createTaskAction(input: any) {
  let employeeId: string
  try {
    await verifyAuth()
    await verifyPermission('task.create')
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // Inject creator reference
  const fullInput = { ...input, assigned_by: employeeId, task_number: `TSK-${Date.now()}` }
  const validation = taskSchema.safeParse(fullInput)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid task inputs.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.createTask({ ...validation.data, task_number: `TSK-${Date.now()}` } as any, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create task.' }
  }
}

export async function assignTaskAction(taskId: string, assigneeId: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.assign')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.reassignTask(taskId, assigneeId, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to assign task.' }
  }
}

export async function reassignTaskAction(taskId: string, newOwnerId: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.assign')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.reassignTask(taskId, newOwnerId, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to reassign task.' }
  }
}

export async function updateTaskAction(taskId: string, input: any) {
  try {
    await verifyAuth()
    await verifyPermission('task.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = taskSchema.partial().safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid task updates.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateTask(taskId, validation.data, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update task.' }
  }
}

export async function updateTaskStatusAction(
  taskId: string,
  newStatus: 'Pending' | 'In Progress' | 'On Hold' | 'Completed' | 'Verified' | 'Closed' | 'Cancelled',
  remarks?: string
) {
  try {
    await verifyAuth()
    await verifyPermission('task.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateTaskStatus(taskId, newStatus, remarks, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update task status.' }
  }
}

export async function completeTaskAction(taskId: string, remarks?: string) {
  try {
    await verifyAuth()
    // Anyone can complete their own task, gated by self-ownership or task update permission
    await verifyPermission('task.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateTaskStatus(taskId, 'Completed', remarks, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to complete task.' }
  }
}

export async function verifyTaskAction(taskId: string, approve: boolean, feedback?: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.verify')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.verifyTask(taskId, approve, feedback, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to verify task.' }
  }
}

export async function closeTaskAction(taskId: string, remarks?: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.close')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateTaskStatus(taskId, 'Closed', remarks, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to close task.' }
  }
}

export async function cancelTaskAction(taskId: string, remarks: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.cancel')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateTaskStatus(taskId, 'Cancelled', remarks, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to cancel task.' }
  }
}

// =====================================================================
// Temporary Acting Assignment Actions
// =====================================================================

export async function createActingAssignmentAction(input: any) {
  try {
    await verifyAuth()
    await verifyPermission('task.acting')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = temporaryActingAssignmentSchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid acting assignment details.',
    }
  }

  try {
    const record = await DailyOperationsService.createActingAssignment(validation.data)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create acting assignment.' }
  }
}

export async function updateActingAssignmentAction(assignmentId: string, input: any) {
  try {
    await verifyAuth()
    await verifyPermission('task.acting')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = temporaryActingAssignmentSchema.partial().safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid acting assignment updates.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.updateActingAssignment(assignmentId, validation.data, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update acting assignment.' }
  }
}

export async function expireActingAssignmentAction(assignmentId: string) {
  try {
    await verifyAuth()
    await verifyPermission('task.acting')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const record = await DailyOperationsService.archiveActingAssignment(assignmentId, performerId)
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to expire acting assignment.' }
  }
}

// =====================================================================
// Daily Operations Actions
// =====================================================================

export async function submitDailySummaryAction(attendanceId: string, summaryText: string) {
  let employeeId: string
  try {
    await verifyAuth()
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    // Perform checkout update using DailyOperationsService orchestration
    const record = await DailyOperationsService.executeCheckout(attendanceId, employeeId, summaryText)
    revalidatePath('/dashboard/org/workforce')
    revalidatePath('/dashboard/org/tasks')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to submit summary and check-out.' }
  }
}

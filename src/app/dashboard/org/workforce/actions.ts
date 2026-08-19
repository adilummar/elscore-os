'use server'

import { revalidatePath } from 'next/cache'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { WorkforceService } from '@/services/WorkforceService'
import {
  workingScheduleSchema,
  checkInSchema,
  attendanceSessionActionSchema,
  recurringAvailabilitySchema,
  availabilityExceptionSchema,
  assignScheduleSchema,
  assignPolicySchema,
  attendancePolicySchema,
  WorkingScheduleInput,
  CheckInInput,
  RecurringAvailabilityInput,
  AvailabilityExceptionInput,
  AssignScheduleInput,
  AssignPolicyInput,
  AttendancePolicyInput,
} from '@/lib/validation/workforce.schema'

// =====================================================================
// Working Schedule Server Actions
// =====================================================================

export async function createWorkingScheduleAction(input: WorkingScheduleInput) {
  try {
    await verifyPermission('working_schedule.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = workingScheduleSchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid working schedule input.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const schedule = await WorkforceService.createWorkingSchedule(validation.data, performerId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: schedule }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create working schedule.' }
  }
}

export async function updateWorkingScheduleAction(
  scheduleId: string,
  input: Partial<WorkingScheduleInput>
) {
  try {
    await verifyPermission('working_schedule.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = workingScheduleSchema.partial().safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid working schedule updates.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const schedule = await WorkforceService.updateWorkingSchedule(scheduleId, validation.data, performerId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: schedule }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update working schedule.' }
  }
}

export async function archiveWorkingScheduleAction(scheduleId: string) {
  try {
    await verifyPermission('working_schedule.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const schedule = await WorkforceService.setWorkingScheduleStatus(scheduleId, 'Inactive')
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: schedule }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive working schedule.' }
  }
}

export async function setWorkingScheduleStatusAction(scheduleId: string, status: 'Active' | 'Inactive') {
  try {
    await verifyPermission('working_schedule.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const schedule = await WorkforceService.setWorkingScheduleStatus(scheduleId, status)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: schedule }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update working schedule status.' }
  }
}

// =====================================================================
// Attendance Server Actions
// =====================================================================

export async function checkInAction(input: Omit<CheckInInput, 'employee_id' | 'attendance_date'> & { remarks?: string }) {
  let employeeId: string
  try {
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const todayStr = new Date().toISOString().split('T')[0]
  const parsedInput = {
    employee_id: employeeId,
    attendance_date: todayStr,
    remarks: input.remarks,
  }

  const validation = checkInSchema.safeParse(parsedInput)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid check-in parameters.',
    }
  }

  try {
    const record = await WorkforceService.checkIn(validation.data, employeeId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to check in.' }
  }
}

export async function checkOutAction(attendanceId: string, remarks?: string) {
  try {
    await getCurrentEmployeeId() // auth check
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = attendanceSessionActionSchema.safeParse({ attendance_id: attendanceId, remarks })
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid check-out parameters.',
    }
  }

  try {
    const record = await WorkforceService.checkOut(validation.data.attendance_id)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to check out.' }
  }
}

export async function startBreakAction(attendanceId: string, remarks?: string) {
  try {
    await getCurrentEmployeeId() // auth check
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = attendanceSessionActionSchema.safeParse({ attendance_id: attendanceId, remarks })
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid break parameters.',
    }
  }

  try {
    const record = await WorkforceService.startBreak(validation.data.attendance_id)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to start break.' }
  }
}

export async function resumeFromBreakAction(attendanceId: string, remarks?: string) {
  try {
    await getCurrentEmployeeId() // auth check
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = attendanceSessionActionSchema.safeParse({ attendance_id: attendanceId, remarks })
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid break parameters.',
    }
  }

  try {
    const record = await WorkforceService.resumeFromBreak(validation.data.attendance_id)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to resume from break.' }
  }
}

export async function approveAttendanceAction(attendanceId: string) {
  let managerEmployeeId: string
  try {
    await verifyPermission('attendance.correct')
    managerEmployeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const record = await WorkforceService.approveAttendance(attendanceId, managerEmployeeId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to approve attendance.' }
  }
}

export async function rejectAttendanceAction(attendanceId: string, reason: string) {
  let managerEmployeeId: string
  try {
    await verifyPermission('attendance.correct')
    managerEmployeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  if (!reason || reason.trim().length < 5) {
    return { success: false, error: 'A valid reason of at least 5 characters is required to reject attendance.' }
  }

  try {
    const record = await WorkforceService.rejectAttendance(attendanceId, managerEmployeeId, reason)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to reject attendance.' }
  }
}

// =====================================================================
// Availability Server Actions
// =====================================================================

export async function updateAvailabilityAction(
  input:
    | { type: 'Recurring'; data: RecurringAvailabilityInput }
    | { type: 'Exception'; data: AvailabilityExceptionInput }
) {
  let employeeId: string
  try {
    employeeId = await getCurrentEmployeeId()
    await verifyPermission('availability.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  if (input.type === 'Recurring') {
    const validation = recurringAvailabilitySchema.safeParse(input.data)
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message || 'Invalid recurring availability parameters.',
      }
    }

    try {
      const record = await WorkforceService.setRecurringAvailability(validation.data, employeeId)
      revalidatePath('/dashboard/org/workforce')
      return { success: true, data: record }
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to set recurring availability.' }
    }
  } else if (input.type === 'Exception') {
    const validation = availabilityExceptionSchema.safeParse(input.data)
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message || 'Invalid exception availability parameters.',
      }
    }

    try {
      const record = await WorkforceService.addCalendarException(validation.data, employeeId)
      revalidatePath('/dashboard/org/workforce')
      return { success: true, data: record }
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to add calendar exception.' }
    }
  } else {
    return { success: false, error: 'Invalid availability type specified.' }
  }
}

export async function archiveAvailabilityAction(availabilityId: string) {
  let employeeId: string
  let permissionsMap: Record<string, boolean> = {}
  try {
    await getCurrentEmployeeId() // triggers auth check
    employeeId = await getCurrentEmployeeId()
    const { getEmployeePermissionsMap } = await import('@/lib/auth/permissions')
    permissionsMap = await getEmployeePermissionsMap()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const isHR = permissionsMap['availability.update'] || false

  try {
    const record = await WorkforceService.archiveAvailability(availabilityId, employeeId, isHR)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive availability.' }
  }
}

// =====================================================================
// Employee Assignment Server Actions
// =====================================================================

export async function assignScheduleToEmployeeAction(input: AssignScheduleInput) {
  try {
    await verifyPermission('working_schedule.assign')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = assignScheduleSchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid assignment input.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    await WorkforceService.assignScheduleToEmployee(validation.data, performerId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to assign working schedule.' }
  }
}

export async function assignPolicyToEmployeeAction(input: AssignPolicyInput) {
  try {
    await verifyPermission('attendance_policy.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = assignPolicySchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid assignment input.',
    }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    await WorkforceService.assignPolicyToEmployee(validation.data, performerId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to assign attendance policy.' }
  }
}

// =====================================================================
// Attendance Policy Server Actions
// =====================================================================

export async function createAttendancePolicyAction(input: AttendancePolicyInput) {
  try {
    await verifyPermission('attendance_policy.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = attendancePolicySchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid policy input.',
    }
  }

  try {
    const policy = await WorkforceService.createAttendancePolicy(validation.data)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: policy }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create policy.' }
  }
}

export async function updateAttendancePolicyAction(
  policyId: string,
  input: Partial<AttendancePolicyInput>
) {
  try {
    await verifyPermission('attendance_policy.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = attendancePolicySchema.partial().safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid policy updates.',
    }
  }

  try {
    const policy = await WorkforceService.updateAttendancePolicy(policyId, validation.data)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: policy }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update policy.' }
  }
}

export async function setAttendancePolicyStatusAction(
  policyId: string,
  status: 'Active' | 'Inactive'
) {
  try {
    await verifyPermission('attendance_policy.manage')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const policy = await WorkforceService.setAttendancePolicyStatus(policyId, status)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: policy }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update policy status.' }
  }
}

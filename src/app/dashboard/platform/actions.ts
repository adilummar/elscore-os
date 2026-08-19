'use server'

import { revalidatePath } from 'next/cache'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { CalendarService } from '@/services/CalendarService'
import { ApprovalService } from '@/services/ApprovalService'
import prisma from '@/lib/db/prisma'

// =========================================================================
// Business Calendar Actions
// =========================================================================

export async function getCalendarAction() {
  try {
    await getCurrentEmployeeId() // auth check
    const data = await CalendarService.getCalendar()
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function updateCalendarAction(workingDays: string[], startTime: string, endTime: string, timeZone: string) {
  try {
    await getCurrentEmployeeId() // auth check
    await verifyPermission('settings.update')

    const calendar = await CalendarService.getCalendar()

    const data = await CalendarService.updateCalendar(
      calendar.calendar_id,
      workingDays,
      startTime,
      endTime,
      timeZone
    )

    revalidatePath('/dashboard/platform/calendar')
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function addHolidayAction(name: string, dateStr: string) {
  try {
    await getCurrentEmployeeId() // auth check
    await verifyPermission('settings.update')

    const record = await CalendarService.addHoliday(name, dateStr)
    revalidatePath('/dashboard/platform/calendar')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function updateHolidayAction(holidayId: string, name: string, dateStr: string) {
  try {
    await getCurrentEmployeeId() // auth check
    await verifyPermission('settings.update')

    const record = await CalendarService.updateHoliday(holidayId, name, dateStr)
    revalidatePath('/dashboard/platform/calendar')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function getHolidaysAction() {
  try {
    await getCurrentEmployeeId() // auth check
    const data = await CalendarService.getHolidays()
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Approval Engine Actions
// =========================================================================

export async function getApprovalsAction() {
  try {
    const employeeId = await getCurrentEmployeeId()

    // Query active approvals via Prisma
    const active = await (prisma as any).operational_approval.findMany({
      orderBy: { created_at: 'desc' },
    })

    // Query approval history via Prisma
    const history = await (prisma as any).operational_approval_history.findMany({
      orderBy: { created_at: 'desc' },
    })

    return {
      success: true,
      data: {
        active: active ?? [],
        history: history ?? [],
        employeeId,
      },
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function processApprovalStepAction(approvalId: string, action: 'Approve' | 'Reject' | 'Return' | 'Cancel', remarks?: string) {
  try {
    await getCurrentEmployeeId() // auth check
    const performerId = await getCurrentEmployeeId()
    const record = await ApprovalService.processStep(approvalId, action, performerId, remarks)
    revalidatePath('/dashboard/platform/approvals')
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function submitHierarchicalApprovalAction(entityType: string, entityId: string, levels: number = 1) {
  try {
    await getCurrentEmployeeId() // auth check
    const submittedBy = await getCurrentEmployeeId()
    const record = await ApprovalService.submitHierarchical(entityType, entityId, submittedBy, levels)
    revalidatePath('/dashboard/platform/approvals')
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function deleteHolidayAction(holidayId: string) {
  try {
    await getCurrentEmployeeId() // auth check
    await verifyPermission('settings.update')
    await CalendarService.deleteHoliday(holidayId)
    revalidatePath('/dashboard/platform/calendar')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

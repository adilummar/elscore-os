'use server'

import { revalidatePath } from 'next/cache'
import { verifyAuth } from '@/lib/supabase/server'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { CalendarService } from '@/services/CalendarService'
import { ApprovalService } from '@/services/ApprovalService'
import { createClient } from '@/lib/supabase/server'

// =========================================================================
// Business Calendar Actions
// =========================================================================

export async function getCalendarAction() {
  try {
    await verifyAuth()
    const data = await CalendarService.getCalendar()
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function updateCalendarAction(workingDays: string[], startTime: string, endTime: string, timeZone: string) {
  try {
    await verifyAuth()
    await verifyPermission('settings.update')

    // CalendarService.getCalendar() auto-creates default row if missing
    const calendar = await CalendarService.getCalendar()

    // Use dedicated update method that uses admin client (bypasses RLS)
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
    await verifyAuth()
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
    await verifyAuth()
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
    await verifyAuth()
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
    await verifyAuth()
    const employeeId = await getCurrentEmployeeId()
    const supabase = await createClient()

    // Query active approvals where user is current approver or initiator
    const { data: active, error: err1 } = await (supabase as any)
      .from('operational_approval')
      .select('*')
      .order('created_at', { ascending: false })

    // Query history logs
    const { data: history, error: err2 } = await (supabase as any)
      .from('operational_approval_history')
      .select('*')
      .order('created_at', { ascending: false })

    if (err1 || err2) throw new Error(err1?.message || err2?.message)

    return { 
      success: true, 
      data: {
        active: active || [],
        history: history || [],
        employeeId
      } 
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function processApprovalStepAction(approvalId: string, action: 'Approve' | 'Reject' | 'Return' | 'Cancel', remarks?: string) {
  try {
    await verifyAuth()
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
    await verifyAuth()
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
    await verifyAuth()
    await verifyPermission('settings.update')
    await CalendarService.deleteHoliday(holidayId)
    revalidatePath('/dashboard/platform/calendar')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

'use server'

import { cookies } from 'next/headers'

/**
 * Stores the currently selected role in the session cookies.
 */
export async function setActiveRoleAction(roleName: string) {
  const cookieStore = await cookies()
  cookieStore.set('active_role', roleName, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  })
}

/**
 * Stores the currently active department context in a cookie.
 * This scopes the dashboard nav, permissions and data to the selected department.
 */
export async function setActiveDepartmentAction(departmentId: string) {
  const cookieStore = await cookies()
  cookieStore.set('active_department', departmentId, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  })
}

import { WorkforceService } from '@/services/WorkforceService'
import { DailyOperationsService } from '@/services/DailyOperationsService'
import { revalidatePath } from 'next/cache'

export async function punchCheckInAction(employeeId: string, remarks: string) {
  try {
    const todayStr = new Date().toISOString().split('T')[0]
    const record = await WorkforceService.checkIn({ employee_id: employeeId, attendance_date: todayStr, remarks }, employeeId)
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function punchCheckOutAction(attendanceId: string, employeeId: string, summary: string) {
  try {
    const record = await DailyOperationsService.executeCheckout(attendanceId, employeeId, summary)
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function startBreakAction(attendanceId: string) {
  try {
    const record = await WorkforceService.startBreak(attendanceId)
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function resumeWorkAction(attendanceId: string) {
  try {
    const record = await WorkforceService.resumeFromBreak(attendanceId)
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function updateDashboardObjectivesAction(employeeId: string, objectives: { text: string; completed: boolean }[]) {
  try {
    const todayStr = new Date().toISOString().split('T')[0]
    const mappedObjectives = objectives.map((o, index) => ({
      id: index + 1,
      title: o.text,
      done: o.completed
    }))
    const record = await DailyOperationsService.submitDailyObjectives(employeeId, mappedObjectives, todayStr)
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function managerReviewCheckoutAction(attendanceId: string, reviewerId: string, status: 'Approved' | 'Rejected', remarks?: string) {
  try {
    const record = await DailyOperationsService.managerReviewCheckout(attendanceId, reviewerId, status, remarks)
    revalidatePath('/dashboard')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}


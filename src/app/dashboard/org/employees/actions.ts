'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { EmployeeService } from '@/services/EmployeeService'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import {
  employeeValidationSchema,
  userAccountValidationSchema,
  employmentAssignmentValidationSchema,
  reportingRelationshipValidationSchema,
  EmployeeInput,
  UserAccountInput,
  EmploymentAssignmentInput,
  ReportingRelationshipInput
} from '@/lib/validation/employee.schema'

/**
 * Registers a new employee, user account, assignment, and reporting relationship.
 */
export async function registerEmployeeAction(
  employeeInput: EmployeeInput,
  userAccountInput: UserAccountInput,
  assignmentInput: EmploymentAssignmentInput,
  reportingInput: ReportingRelationshipInput,
  roleIds?: string[],
  primaryRoleId?: string,
  createAuthAccount?: boolean,
  authPassword?: string
) {
  try {
    await verifyPermission('employee.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // Validate inputs
  const employeeVal = employeeValidationSchema.safeParse(employeeInput)
  if (!employeeVal.success) {
    return { success: false, error: employeeVal.error.issues[0]?.message || 'Invalid employee details.' }
  }

  const userAccountVal = userAccountValidationSchema.safeParse(userAccountInput)
  if (!userAccountVal.success) {
    return { success: false, error: userAccountVal.error.issues[0]?.message || 'Invalid user account details.' }
  }

  const assignmentVal = employmentAssignmentValidationSchema.safeParse(assignmentInput)
  if (!assignmentVal.success) {
    return { success: false, error: assignmentVal.error.issues[0]?.message || 'Invalid employment assignment details.' }
  }

  const reportingVal = reportingRelationshipValidationSchema.safeParse(reportingInput)
  if (!reportingVal.success) {
    return { success: false, error: reportingVal.error.issues[0]?.message || 'Invalid reporting manager details.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const employee = await EmployeeService.registerEmployee(
      employeeVal.data,
      { ...userAccountVal.data, password: authPassword } as any,
      assignmentVal.data,
      reportingVal.data,
      performerId,
      roleIds,
      primaryRoleId
    )
    revalidatePath('/dashboard/org/employees')
    return { success: true, employee }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

/**
 * Updates employee profile details, user credentials, active assignments,
 * or reporting structures.
 */
export async function updateEmployeeAction(
  employeeId: string,
  employeeInput?: Partial<EmployeeInput>,
  userAccountInput?: Partial<UserAccountInput>,
  assignmentInput?: Partial<EmploymentAssignmentInput>,
  reportingInput?: Partial<ReportingRelationshipInput>,
  roleIds?: string[],
  primaryRoleId?: string
) {
  try {
    await verifyPermission('employee.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
    if (employeeId === ceoId) {
      if (employeeInput?.status && employeeInput.status !== 'Active') {
        return { success: false, error: 'Business Validation Error: The bootstrap CEO profile status must remain Active.' }
      }
      if (userAccountInput?.status && userAccountInput.status !== 'Active') {
        return { success: false, error: 'Business Validation Error: The bootstrap CEO user account cannot be deactivated.' }
      }
      if (assignmentInput?.employment_status && assignmentInput.employment_status !== 'Active') {
        return { success: false, error: 'Business Validation Error: The bootstrap CEO active employment assignment status must remain Active.' }
      }
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // Zod validation on provided fields (partial parsing)
  if (employeeInput) {
    const val = employeeValidationSchema.partial().safeParse(employeeInput)
    if (!val.success) return { success: false, error: val.error.issues[0]?.message || 'Invalid employee update details.' }
  }

  if (userAccountInput) {
    const val = userAccountValidationSchema.partial().safeParse(userAccountInput)
    if (!val.success) return { success: false, error: val.error.issues[0]?.message || 'Invalid user account update details.' }
  }

  if (assignmentInput) {
    const val = employmentAssignmentValidationSchema.partial().safeParse(assignmentInput)
    if (!val.success) return { success: false, error: val.error.issues[0]?.message || 'Invalid assignment update details.' }
  }

  if (reportingInput) {
    const val = reportingRelationshipValidationSchema.partial().safeParse(reportingInput)
    if (!val.success) return { success: false, error: val.error.issues[0]?.message || 'Invalid reporting manager details.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    await EmployeeService.updateEmployee(
      employeeId,
      employeeInput,
      userAccountInput,
      assignmentInput,
      reportingInput,
      performerId,
      roleIds,
      primaryRoleId
    )
    revalidatePath('/dashboard/org/employees')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

/**
 * Closes employment details, deactivates credentials access, and archives profile.
 */
export async function archiveEmployeeAction(employeeId: string) {
  try {
    await verifyPermission('employee.archive')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
    if (employeeId === ceoId) {
      return { success: false, error: 'Business Validation Error: The bootstrap CEO profile cannot be archived.' }
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    await EmployeeService.archiveEmployee(employeeId, performerId)
    revalidatePath('/dashboard/org/employees')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

/**
 * Sends a password reset email flow link for the specified user account email.
 */
export async function resetEmployeePasswordAction(employeeId: string, email: string) {
  try {
    await verifyPermission('employee.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/login/update-password`
  })

  if (error) {
    return { success: false, error: error.message }
  }

  // Log password reset trigger
  try {
    const performerId = await getCurrentEmployeeId()
    EventBus.emit({
      audit: {
        entityName: 'auth',
        entityId: employeeId,
        action: PlatformEvents.PASSWORD_RESET,
        performedBy: performerId,
        remarks: `Administrator triggered password reset flow for email: ${email}.`
      }
    })
  } catch (err) {
    console.error('[resetEmployeePasswordAction audit log]', err)
  }

  return { success: true }
}

/**
 * Updates an employee's supervisor link in the active reporting relationship.
 */
export async function updateReportingManagerAction(employeeId: string, managerId: string | null) {
  try {
    await verifyPermission('employee.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    await EmployeeService.updateEmployee(
      employeeId,
      undefined,
      undefined,
      undefined,
      { manager_id: managerId },
      performerId
    )
    revalidatePath('/dashboard/org/employees')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

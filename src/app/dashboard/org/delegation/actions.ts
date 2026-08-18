'use server'

import { revalidatePath } from 'next/cache'
import { verifyAuth } from '@/lib/supabase/server'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { DelegationService } from '@/services/DelegationService'
import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'

export async function getDelegationsAction() {
  try {
    await verifyAuth()
    const [assignments, roles, employees] = await Promise.all([
      TemporaryActingAssignmentRepository.listAllAssignments(),
      RoleRepository.listRoles(),
      EmployeeRepository.listEmployees()
    ])

    return {
      success: true,
      data: {
        assignments,
        roles: roles.filter(r => r.status === 'Active'),
        employees: employees.filter(e => e.status === 'Active')
      }
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function createDelegationAction(employeeId: string, actingRoleId: string, startDate: string, endDate: string) {
  try {
    await verifyAuth()
    await verifyPermission('role.assign') // HR level permission
    const performerId = await getCurrentEmployeeId()

    const record = await DelegationService.createDelegation(employeeId, actingRoleId, startDate, endDate, performerId)
    revalidatePath('/dashboard/org/delegation')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function checkAndExpireDelegationsAction() {
  try {
    await verifyAuth()
    await verifyPermission('role.assign')
    const count = await DelegationService.checkAndExpireDelegations()
    revalidatePath('/dashboard/org/delegation')
    return { success: true, expiredCount: count }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

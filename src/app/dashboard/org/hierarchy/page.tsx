import * as React from 'react'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { UserAccountRepository } from '@/repositories/UserAccountRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { HierarchyClient } from './HierarchyClient'
import type { EmployeeWithDetails } from '../employees/page'

export const metadata = {
  title: 'Reporting Hierarchy | Organization OS',
}

import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export default async function ReportingHierarchyPage() {
  try {
    await verifyPermission('employee.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // 1. Fetch raw directory details in parallel
  const rawEmployees = await EmployeeRepository.listEmployees()
  const [userAccounts, activeAssignments, activeRelationships, employeeRoles] = await Promise.all([
    UserAccountRepository.listUserAccounts(),
    EmploymentAssignmentRepository.getActiveAssignments(),
    ReportingRelationshipRepository.getActiveRelationships(),
    EmployeeRoleRepository.listAllEmployeeRoles()
  ])

  // 2. Map relationships
  const userAccountMap = new Map(userAccounts.map(ua => [ua.employee_id, ua]))
  const assignmentMap = new Map(activeAssignments.map(ea => [ea.employee_id, ea]))
  const relationshipMap = new Map(activeRelationships.map(rr => [rr.employee_id, rr]))
  
  const rolesMap = employeeRoles.reduce((acc, curr) => {
    if (curr.employee_id) {
      if (!acc[curr.employee_id]) acc[curr.employee_id] = []
      acc[curr.employee_id].push(curr)
    }
    return acc
  }, {} as Record<string, any[]>)

  const employees: EmployeeWithDetails[] = rawEmployees.map(emp => ({
    ...emp,
    user_account: userAccountMap.get(emp.employee_id) || null,
    active_assignment: assignmentMap.get(emp.employee_id) || null,
    active_relationship: relationshipMap.get(emp.employee_id) || null,
    employee_roles: rolesMap[emp.employee_id] || []
  }))

  return <HierarchyClient employees={employees} />
}

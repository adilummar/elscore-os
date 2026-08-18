import * as React from 'react'
import { EmployeeRepository, RawEmployee } from '@/repositories/EmployeeRepository'
import { UserAccountRepository, RawUserAccount } from '@/repositories/UserAccountRepository'
import { EmploymentAssignmentRepository, RawEmploymentAssignment } from '@/repositories/EmploymentAssignmentRepository'
import { ReportingRelationshipRepository, RawReportingRelationship } from '@/repositories/ReportingRelationshipRepository'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'
import { DesignationRepository } from '@/repositories/DesignationRepository'
import { WorkingScheduleRepository } from '@/repositories/WorkingScheduleRepository'
import { AttendancePolicyRepository } from '@/repositories/AttendancePolicyRepository'
import { EmployeeListClient } from './EmployeeListClient'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'

export const metadata = {
  title: 'Employee Registry Directory',
}

import { RoleRepository } from '@/repositories/RoleRepository'
import { verifyPermission, getEmployeePermissionsMap } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

import { EmployeeRoleRepository, RawEmployeeRole } from '@/repositories/EmployeeRoleRepository'

export interface EmployeeWithDetails extends RawEmployee {
  user_account: RawUserAccount | null
  active_assignment: RawEmploymentAssignment | null
  active_relationship: RawReportingRelationship | null
  employee_roles: RawEmployeeRole[]
}

export default async function EmployeeRegistryPage() {
  try {
    await verifyPermission('employee.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // 1. Fetch raw employees, departments, designations, schedules, policies, and roles
  const [
    rawEmployees,
    departments,
    designations,
    schedules,
    policies,
    roles
  ] = await Promise.all([
    EmployeeRepository.listEmployees(),
    DepartmentRepository.listDepartments(),
    DesignationRepository.listDesignations(),
    WorkingScheduleRepository.findAll(),
    AttendancePolicyRepository.findAll(),
    RoleRepository.listRoles()
  ])

  // 2. Fetch all user accounts, active assignments, and active reporting relationships in parallel
  const [userAccounts, activeAssignments, activeRelationships, employeeRoles] = await Promise.all([
    UserAccountRepository.listUserAccounts(),
    EmploymentAssignmentRepository.getActiveAssignments(),
    ReportingRelationshipRepository.getActiveRelationships(),
    EmployeeRoleRepository.listAllEmployeeRoles()
  ])

  // 3. Create mapping lookup structures to achieve O(1) in-memory merges
  const userAccountMap: Record<string, RawUserAccount> = {}
  userAccounts.forEach(ua => {
    userAccountMap[ua.employee_id] = ua
  })

  const assignmentMap: Record<string, RawEmploymentAssignment> = {}
  activeAssignments.forEach(ea => {
    assignmentMap[ea.employee_id] = ea
  })

  const relationshipMap = activeRelationships.reduce((acc, curr) => {
    if (curr.employee_id) acc[curr.employee_id] = curr
    return acc
  }, {} as Record<string, RawReportingRelationship>)

  const rolesMap = employeeRoles.reduce((acc, curr) => {
    if (curr.employee_id) {
      if (!acc[curr.employee_id]) acc[curr.employee_id] = []
      acc[curr.employee_id].push(curr)
    }
    return acc
  }, {} as Record<string, RawEmployeeRole[]>)

  // 4. Merge all attributes together
  const employees: EmployeeWithDetails[] = rawEmployees.map(emp => ({
    ...emp,
    user_account: userAccountMap[emp.employee_id] || null,
    active_assignment: assignmentMap[emp.employee_id] || null,
    active_relationship: relationshipMap[emp.employee_id] || null,
    employee_roles: rolesMap[emp.employee_id] || []
  }))

  const permissionsMap = await getEmployeePermissionsMap()
  const activeRoles = roles.filter(r => r.status === 'Active')

  const bootstrapCeoId = await OrgInitializationRepository.getBootstrapCeoId()

  // Render the directory list client component
  return (
    <EmployeeListClient 
      employees={employees} 
      departments={departments}
      designations={designations}
      schedules={schedules}
      policies={policies}
      permissionsMap={permissionsMap}
      roles={activeRoles}
      bootstrapCeoId={bootstrapCeoId}
    />
  )
}

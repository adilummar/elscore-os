import * as React from 'react'
import { redirect } from 'next/navigation'
import { getCurrentEmployeeId } from '@/lib/auth/permissions'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { ProfileSettingsClient } from './ProfileSettingsClient'

export const metadata = {
  title: 'Profile Settings | El Score OS',
  description: 'Manage employee profile settings and update account password'
}

export default async function ProfileSettingsPage() {
  let employeeId: string
  try {
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    redirect('/login')
  }

  const employee = await EmployeeRepository.getEmployeeById(employeeId)
  if (!employee) {
    redirect('/login')
  }

  // Fetch active assignment to get department & designation
  const assignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(employeeId)
  const departmentName = assignment ? (assignment as any).department_name || 'Operations' : 'Operations'
  const designationName = assignment ? (assignment as any).designation_name || 'Staff' : 'Staff'

  // Fetch roles
  const empRoles = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
  const allRoles = await RoleRepository.listRoles()
  const primaryRoleMapping = empRoles.find(er => er.is_primary)
  let roleName = 'Employee'

  if (primaryRoleMapping) {
    const matchedRole = allRoles.find(r => r.role_id === primaryRoleMapping.role_id)
    if (matchedRole) roleName = matchedRole.name
  }

  return (
    <ProfileSettingsClient
      employee={{
        first_name: employee.first_name,
        last_name: employee.last_name,
        email: employee.email,
        status: employee.status
      }}
      departmentName={departmentName}
      designationName={designationName}
      roleName={roleName}
    />
  )
}

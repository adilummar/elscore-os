import * as React from 'react'
import { RoleRepository } from '@/repositories/RoleRepository'
import { PermissionRepository } from '@/repositories/PermissionRepository'
import { RolePermissionRepository } from '@/repositories/RolePermissionRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleListClient } from './RoleListClient'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'

export const metadata = {
  title: 'Roles & Permissions | Organization OS',
}

export type RoleWithDetails = {
  role_id: string
  name: string
  status: string
  created_at: Date
  created_by: string | null
  updated_at: Date
  updated_by: string | null
  employeeCount: number
  permissionsCount: number
}

import { verifyPermission, getEmployeePermissionsMap } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export default async function RolesPage() {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // Query DB tables in parallel
  const [
    roles,
    permissions,
    rolePermissions,
    employees,
    employeeRoles
  ] = await Promise.all([
    RoleRepository.listRoles(),
    PermissionRepository.listPermissions(),
    RolePermissionRepository.listAllRolePermissions(),
    EmployeeRepository.listEmployees(),
    EmployeeRoleRepository.listAllEmployeeRoles()
  ])

  // Count employees per role
  const employeeCountMap = new Map<string, number>()
  employeeRoles.forEach(er => {
    employeeCountMap.set(er.role_id, (employeeCountMap.get(er.role_id) || 0) + 1)
  })

  // Count permissions per role
  const permissionCountMap = new Map<string, number>()
  rolePermissions.forEach(rp => {
    permissionCountMap.set(rp.role_id, (permissionCountMap.get(rp.role_id) || 0) + 1)
  })

  const rolesWithCounts: RoleWithDetails[] = roles.map(r => ({
    ...r,
    employeeCount: employeeCountMap.get(r.role_id) || 0,
    permissionsCount: permissionCountMap.get(r.role_id) || 0
  }))

  const permissionsMap = await getEmployeePermissionsMap()

  const bootstrapCeoId = await OrgInitializationRepository.getBootstrapCeoId()

  return (
    <RoleListClient
      roles={rolesWithCounts}
      permissions={permissions}
      rolePermissions={rolePermissions}
      employees={employees}
      employeeRoles={employeeRoles}
      permissionsMap={permissionsMap}
      bootstrapCeoId={bootstrapCeoId}
    />
  )
}

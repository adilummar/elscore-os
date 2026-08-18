'use server'

import { revalidatePath } from 'next/cache'

import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { AccessControlService } from '@/services/AccessControlService'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RolePermissionRepository } from '@/repositories/RolePermissionRepository'
import {
  roleValidationSchema,
  permissionValidationSchema,
  RoleInput,
  PermissionInput
} from '@/lib/validation/access.schema'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { RoleRepository } from '@/repositories/RoleRepository'

// 1. Create Role
export async function createRoleAction(input: RoleInput) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = roleValidationSchema.safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid role input.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const role = await AccessControlService.createRole(validation.data, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: role }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create role.' }
  }
}

// 2. Update Role
export async function updateRoleAction(roleId: string, input: Partial<RoleInput>) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = roleValidationSchema.partial().safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid role updates.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const role = await AccessControlService.updateRole(roleId, validation.data, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: role }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update role.' }
  }
}

// 3. Archive Role
export async function archiveRoleAction(roleId: string) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const role = await AccessControlService.updateRole(roleId, { status: 'Archived' }, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: role }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive role.' }
  }
}

// 4. Assign Role (to employee)
export async function assignRoleAction(employeeId: string, roleId: string, isPrimary: boolean) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
    if (employeeId === ceoId) {
      const activeRolesList = await RoleRepository.listRoles()
      const ceoRole = activeRolesList.find(r => r.name === 'CEO')
      if (ceoRole) {
        // If the role being assigned is NOT CEO, and is set as primary, it would make the CEO role non-primary.
        if (roleId !== ceoRole.role_id && isPrimary) {
          return { success: false, error: 'Business Validation Error: The primary CEO role cannot be removed or demoted for the bootstrap CEO.' }
        }
        // If the role being assigned is CEO, it must be primary.
        if (roleId === ceoRole.role_id && !isPrimary) {
          return { success: false, error: 'Business Validation Error: The CEO role must remain primary for the bootstrap CEO.' }
        }
      }
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    // Fetch existing mappings
    const existing = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
    const mappings = existing.map(e => ({ role_id: e.role_id, is_primary: e.is_primary }))

    // If already exists, update its primary setting. Otherwise add it.
    const matchIndex = mappings.findIndex(m => m.role_id === roleId)
    if (matchIndex >= 0) {
      if (isPrimary) {
        // Set all others to false
        mappings.forEach((m, idx) => {
          mappings[idx].is_primary = idx === matchIndex
        })
      } else {
        mappings[matchIndex].is_primary = false
      }
    } else {
      if (isPrimary) {
        // Set all others to false
        mappings.forEach((m, idx) => {
          mappings[idx].is_primary = false
        })
      }
      mappings.push({ role_id: roleId, is_primary: isPrimary })
    }

    const performerId = await getCurrentEmployeeId()
    const res = await AccessControlService.assignEmployeeRoles(employeeId, mappings, performerId)
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: res }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to assign role to employee.' }
  }
}

// 5. Remove Role (from employee)
export async function removeRoleAction(employeeId: string, roleId: string) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
    if (employeeId === ceoId) {
      const activeRolesList = await RoleRepository.listRoles()
      const ceoRole = activeRolesList.find(r => r.name === 'CEO')
      if (ceoRole && roleId === ceoRole.role_id) {
        return { success: false, error: 'Business Validation Error: The primary CEO role cannot be removed from the bootstrap CEO.' }
      }
    }
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const existing = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
    const mappings = existing.map(e => ({ role_id: e.role_id, is_primary: e.is_primary }))

    const filtered = mappings.filter(m => m.role_id !== roleId)
    
    // Check if we just removed the primary role. If so, make the first remaining role primary.
    const removedPrimary = existing.some(e => e.role_id === roleId && e.is_primary)
    if (removedPrimary && filtered.length > 0) {
      filtered[0].is_primary = true
    }

    const performerId = await getCurrentEmployeeId()
    const res = await AccessControlService.assignEmployeeRoles(employeeId, filtered, performerId)
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: res }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to remove role from employee.' }
  }
}

// 6. Create Permission
export async function createPermissionAction(input: PermissionInput) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = permissionValidationSchema.safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid permission input.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const permission = await AccessControlService.createPermission(validation.data, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: permission }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create permission.' }
  }
}

// 7. Update Permission
export async function updatePermissionAction(permissionId: string, input: Partial<PermissionInput>) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = permissionValidationSchema.partial().safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid permission updates.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const permission = await AccessControlService.updatePermission(permissionId, validation.data, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: permission }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update permission.' }
  }
}

// 8. Assign Permission (to role)
export async function assignPermissionAction(
  roleId: string,
  permissionId: string,
  scope: 'Own' | 'Team' | 'Department' | 'Organization'
) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    // Fetch existing mappings
    const existing = await RolePermissionRepository.listPermissionsByRoleId(roleId)
    const mappings = existing.map(m => ({ permission_id: m.permission_id, scope: m.scope as any }))

    // Add or update
    const matchIndex = mappings.findIndex(m => m.permission_id === permissionId)
    if (matchIndex >= 0) {
      mappings[matchIndex].scope = scope
    } else {
      mappings.push({ permission_id: permissionId, scope })
    }

    const performerId = await getCurrentEmployeeId()
    const res = await AccessControlService.updateRolePermissions(roleId, mappings, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: res }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to assign permission to role.' }
  }
}

// 9. Remove Permission (from role)
export async function removePermissionAction(roleId: string, permissionId: string) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    // Fetch existing mappings
    const existing = await RolePermissionRepository.listPermissionsByRoleId(roleId)
    const mappings = existing.map(m => ({ permission_id: m.permission_id, scope: m.scope as any }))

    const filtered = mappings.filter(m => m.permission_id !== permissionId)

    const performerId = await getCurrentEmployeeId()
    const res = await AccessControlService.updateRolePermissions(roleId, filtered, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: res }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to remove permission from role.' }
  }
}

// 10. Update Role Permissions Matrix
export async function updateRolePermissionsAction(
  roleId: string,
  permissions: { permission_id: string; scope: 'Own' | 'Team' | 'Department' | 'Organization' }[]
) {
  try {
    await verifyPermission('hr.roles')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const res = await AccessControlService.updateRolePermissions(roleId, permissions, performerId)
    revalidatePath('/dashboard/org/roles')
    return { success: true, data: res }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to configure role permissions matrix.' }
  }
}

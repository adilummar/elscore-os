import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { UserAccountRepository } from '@/repositories/UserAccountRepository'
import { AccessControlService } from '@/services/AccessControlService'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { RolePermissionRepository } from '@/repositories/RolePermissionRepository'
import { PermissionRepository } from '@/repositories/PermissionRepository'
import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'

import { cookies } from 'next/headers'

/**
 * Retrieves the currently logged-in employee ID.
 * Throws an error if the user is unauthenticated, has no registered employee profile,
 * or if the account/employee is archived or inactive.
 */
export async function getCurrentEmployeeId(): Promise<string> {
  if (process.env.NODE_ENV === 'development' && typeof global !== 'undefined' && (global as any).__MOCK_EMPLOYEE_ID__) {
    return (global as any).__MOCK_EMPLOYEE_ID__
  }

  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    throw new Error('User session not found.')
  }

  const account = await UserAccountRepository.getUserAccountByEmail(session.user.email)
  if (!account || !account.employee_id) {
    throw new Error('No employee profile mapped to this user session.')
  }

  if (account.status !== 'Active') {
    throw new Error('Unauthorized access: user account is inactive or locked.')
  }

  const employee = await EmployeeRepository.getEmployeeById(account.employee_id)
  if (!employee || employee.status === 'Archived') {
    throw new Error('Unauthorized access: employee profile has been archived.')
  }

  return account.employee_id
}


/**
 * Resolves active role IDs for an employee based on session cookies.
 * Falls back to primary role or first active role.
 */
export async function getActiveRoleIds(employeeId: string): Promise<string[]> {
  const employeeRoles = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
  
  // Fetch active temporary acting assignments
  let actingRoleIds: string[] = []
  try {
    const assignments = await TemporaryActingAssignmentRepository.listAssignmentsByEmployee(employeeId)
    const today = new Date().toISOString().split('T')[0]
    const activeAssignments = assignments.filter(
      a => a.status === 'Active' && a.start_date <= today && a.end_date >= today
    )
    actingRoleIds = activeAssignments.map(a => a.acting_role_id)
  } catch (err) {
    console.error('[getActiveRoleIds] Failed to query acting assignments:', err)
  }

  // Filter active roles list
  const roles = await RoleRepository.listRoles()
  const activeRolesMap = new Map(roles.filter(r => r.status === 'Active').map(r => [r.role_id, r.name]))

  // Combined assigned active roles (both regular and acting)
  const allAssignedActiveRoleIds = [
    ...employeeRoles.map(er => er.role_id),
    ...actingRoleIds
  ].filter(roleId => activeRolesMap.has(roleId))

  if (allAssignedActiveRoleIds.length === 0) {
    return []
  }

  // Get active role name from cookie
  const cookieStore = await cookies()
  const activeRoleName = cookieStore.get('active_role')?.value

  if (activeRoleName) {
    // Try to find the matched active role ID
    const matchedRoleId = allAssignedActiveRoleIds.find(roleId => activeRolesMap.get(roleId) === activeRoleName)
    if (matchedRoleId) {
      return [matchedRoleId]
    }
  }

  // Fallback: Primary role
  const primaryRoleOpt = employeeRoles.find(er => er.is_primary && activeRolesMap.has(er.role_id))
  if (primaryRoleOpt) {
    return [primaryRoleOpt.role_id]
  }

  return [allAssignedActiveRoleIds[0]]
}

/**
 * Asserts that the currently logged-in user holds the required permission capability.
 * Returns the highest scope inherited for this permission.
 * Throws an error if permission is missing.
 */
export async function verifyPermission(
  permissionCode: string
): Promise<'Own' | 'Team' | 'Department' | 'Organization'> {
  if (process.env.NODE_ENV === 'development' && typeof global !== 'undefined' && (global as any).__MOCK_EMPLOYEE_ID__) {
    return 'Organization'
  }

  const employeeId = await getCurrentEmployeeId()
  const activeRoleIds = await getActiveRoleIds(employeeId)

  const cookieStore = await cookies()
  const activeRoleName = cookieStore.get('active_role')?.value

  // CEO fast-path via cookie
  if (activeRoleName === 'CEO') {
    return 'Organization'
  }

  // CEO fast-path via DB role lookup (when cookie is absent)
  if (!activeRoleName && activeRoleIds.length > 0) {
    const roles = await RoleRepository.listRoles()
    const activeRoleNames = activeRoleIds.map(id => roles.find(r => r.role_id === id)?.name).filter(Boolean)
    if (activeRoleNames.includes('CEO')) {
      return 'Organization'
    }
  }

  // Dual Role Support: Intercept if the active role cookie is set to 'Executive Director'
  if (activeRoleName === 'Executive Director') {
    const isView =
      permissionCode.endsWith('.view') ||
      permissionCode.endsWith('.read') ||
      permissionCode.endsWith('.list') ||
      permissionCode.includes('dashboard') ||
      permissionCode.includes('history') ||
      permissionCode === 'platform.history'

    if (isView) {
      return 'Organization'
    } else {
      console.warn(`[Permissions] Blocked write operation for Executive Director active role: ${permissionCode}`)
      throw new Error(`Unauthorized write access: Executive Director role has read-only capability.`)
    }
  }
  
  const evaluation = await AccessControlService.evaluatePermission(
    employeeId,
    permissionCode,
    activeRoleIds
  )

  if (!evaluation.hasAccess || !evaluation.scope) {
    console.warn(`[Permissions] Access denied for employee ${employeeId} on code: ${permissionCode}`)
    throw new Error(`Unauthorized access: missing capability "${permissionCode}".`)
  }

  return evaluation.scope
}

/**
 * Retrieves a checklist mapping of all active permission codes inherited by the current logged-in employee.
 * Useful for client-side rendering switches.
 */
export async function getEmployeePermissionsMap(): Promise<Record<string, boolean>> {
  try {
    const employeeId = await getCurrentEmployeeId()
    
    // Get active role ID based on session/cookie and assignments
    const activeRoleIds = await getActiveRoleIds(employeeId)
    if (activeRoleIds.length === 0) {
      return {}
    }

    const cookieStore = await cookies()
    const activeRoleName = cookieStore.get('active_role')?.value

    // CEO fast-path via cookie
    if (activeRoleName === 'CEO') {
      const allPermissions = await PermissionRepository.listPermissions()
      const permissionMap: Record<string, boolean> = {}
      allPermissions.filter(p => p.status === 'Active').forEach(p => {
        permissionMap[p.code] = true
      })
      return permissionMap
    }

    // CEO fast-path via DB role lookup (when cookie is absent)
    if (!activeRoleName && activeRoleIds.length > 0) {
      const roles = await RoleRepository.listRoles()
      const activeRoleNames = activeRoleIds.map(id => roles.find(r => r.role_id === id)?.name).filter(Boolean)
      if (activeRoleNames.includes('CEO')) {
        const allPermissions = await PermissionRepository.listPermissions()
        const permissionMap: Record<string, boolean> = {}
        allPermissions.filter(p => p.status === 'Active').forEach(p => {
          permissionMap[p.code] = true
        })
        return permissionMap
      }
    }

    // If active role cookie is Executive Director, override permissions map
    if (activeRoleName === 'Executive Director') {
      const allPermissions = await PermissionRepository.listPermissions()
      const activePermissions = allPermissions.filter(p => p.status === 'Active')
      const permissionMap: Record<string, boolean> = {}
      activePermissions.forEach(p => {
        const code = p.code
        const isView =
          code.endsWith('.view') ||
          code.endsWith('.read') ||
          code.endsWith('.list') ||
          code.includes('dashboard') ||
          code.includes('history') ||
          code === 'platform.history'
        permissionMap[code] = isView
      })
      return permissionMap
    }

    // Fetch mappings for only the active role
    const mappings = await RolePermissionRepository.listAllRolePermissions()
    const matchingMappings = mappings.filter(m => activeRoleIds.includes(m.role_id))

    // Fetch permissions list
    const allPermissions = await PermissionRepository.listPermissions()
    const activePermissions = allPermissions.filter(p => p.status === 'Active')

    const permissionMap: Record<string, boolean> = {}
    activePermissions.forEach(p => {
      const isMapped = matchingMappings.some(m => m.permission_id === p.permission_id)
      if (isMapped) {
        permissionMap[p.code] = true
      }
    })

    return permissionMap
  } catch (err) {
    console.warn('[getEmployeePermissionsMap] Could not load permissions (expected during bootstrap):', err)
    return {}
  }
}

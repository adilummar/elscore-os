import { RoleRepository, RawRole } from '@/repositories/RoleRepository'
import { PermissionRepository, RawPermission } from '@/repositories/PermissionRepository'
import { EmployeeRoleRepository, RawEmployeeRole } from '@/repositories/EmployeeRoleRepository'
import { RolePermissionRepository, RawRolePermission } from '@/repositories/RolePermissionRepository'
import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { RoleInput, PermissionInput } from '@/lib/validation/access.schema'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'

export class AccessControlService {
  // =====================================================================
  // Role Master Business Logic
  // =====================================================================

  static async createRole(input: RoleInput, performerId?: string): Promise<RawRole> {
    const existing = await RoleRepository.getRoleByName(input.name)
    if (existing) {
      throw new Error(`Role with name "${input.name}" already exists.`)
    }

    const role = await RoleRepository.createRole({
      name: input.name,
      status: input.status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'role',
          entityId: role.role_id,
          action: PlatformEvents.ROLE_CREATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Role',
          entityId: role.role_id,
          action: `Created role "${role.name}"`,
          performedBy: performerId,
        }
      })
    }

    return role
  }

  static async updateRole(roleId: string, input: Partial<RoleInput>, performerId?: string): Promise<RawRole> {
    const existing = await RoleRepository.getRoleById(roleId)
    if (!existing) {
      throw new Error('Role not found.')
    }

    if (input.name && input.name !== existing.name) {
      const duplicate = await RoleRepository.getRoleByName(input.name)
      if (duplicate) {
        throw new Error(`Role with name "${input.name}" already exists.`)
      }
    }

    const role = await RoleRepository.updateRole(roleId, {
      ...input,
      updated_at: new Date().toISOString()
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'role',
          entityId: roleId,
          action: PlatformEvents.ROLE_UPDATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Role',
          entityId: roleId,
          action: `Updated role details for "${role.name}"`,
          performedBy: performerId,
        }
      })
    }

    return role
  }

  // =====================================================================
  // Permission Master Business Logic
  // =====================================================================

  static async createPermission(input: PermissionInput, performerId?: string): Promise<RawPermission> {
    const existing = await PermissionRepository.getPermissionByCode(input.code)
    if (existing) {
      throw new Error(`Permission with code "${input.code}" already exists.`)
    }

    const permission = await PermissionRepository.createPermission({
      name: input.name,
      code: input.code,
      category: input.category,
      status: input.status,
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'permission',
          entityId: permission.permission_id,
          action: PlatformEvents.PERMISSION_CREATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Role',
          entityId: permission.permission_id,
          action: `Created new permission master "${permission.name}" (${permission.code})`,
          performedBy: performerId,
        }
      })
    }

    return permission
  }

  static async updatePermission(
    permissionId: string,
    input: Partial<PermissionInput>,
    performerId?: string
  ): Promise<RawPermission> {
    const existing = await PermissionRepository.getPermissionById(permissionId)
    if (!existing) {
      throw new Error('Permission not found.')
    }

    if (input.code && input.code !== existing.code) {
      const duplicate = await PermissionRepository.getPermissionByCode(input.code)
      if (duplicate) {
        throw new Error(`Permission with code "${input.code}" already exists.`)
      }
    }

    const permission = await PermissionRepository.updatePermission(permissionId, {
      ...input,
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'permission',
          entityId: permissionId,
          action: PlatformEvents.PERMISSION_UPDATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Role',
          entityId: permissionId,
          action: `Updated permission master details for "${permission.name}"`,
          performedBy: performerId,
        }
      })
    }

    return permission
  }

  // =====================================================================
  // Employee Role Assignments
  // =====================================================================

  /**
   * Assigns multiple roles to an employee.
   * Business Rules:
   * - Must contain exactly one primary role designation.
   * - Only active roles can be assigned.
   * - Maintains transactional safety on write failures.
   */
  static async assignEmployeeRoles(
    employeeId: string,
    roleAssignments: { role_id: string; is_primary: boolean }[],
    performerId?: string
  ): Promise<RawEmployeeRole[]> {
    const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
    if (employeeId === ceoId) {
      const activeRolesList = await RoleRepository.listRoles()
      const ceoRole = activeRolesList.find(r => r.name === 'CEO')
      if (!ceoRole) {
        throw new Error('Business Validation Error: System CEO role not found.')
      }
      const hasCeoPrimary = roleAssignments.some(ra => ra.role_id === ceoRole.role_id && ra.is_primary)
      if (!hasCeoPrimary) {
        throw new Error('Business Validation Error: The primary CEO role cannot be removed from the bootstrap CEO.')
      }
    }

    if (roleAssignments.length === 0) {
      throw new Error('Employee must have at least one assigned role.')
    }

    // Verify exactly one primary role is designated
    const primaryRoles = roleAssignments.filter(ra => ra.is_primary)
    if (primaryRoles.length !== 1) {
      throw new Error('Employee must have exactly one primary role assigned.')
    }

    // Retrieve active roles list from DB to check statuses
    const activeRoles = await RoleRepository.listRoles()
    const activeRoleIds = new Set(activeRoles.filter(r => r.status === 'Active').map(r => r.role_id))

    for (const assignment of roleAssignments) {
      if (!activeRoleIds.has(assignment.role_id)) {
        throw new Error('Cannot assign an inactive or archived role to an employee.')
      }
    }

    // Capture existing bindings for transaction safety fallback
    const originalMappings = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)

    try {
      // Clear current assignments
      await EmployeeRoleRepository.deleteRolesForEmployee(employeeId)

      // Create new assignments
      const createdMappings: RawEmployeeRole[] = []
      for (const assignment of roleAssignments) {
        const mapping = await EmployeeRoleRepository.createEmployeeRole({
          employee_id: employeeId,
          role_id: assignment.role_id,
          is_primary: assignment.is_primary,
          created_at: new Date().toISOString()
        })
        createdMappings.push(mapping)
      }

      // Emit Events
      if (performerId) {
        const originalRoleIds = originalMappings.map(o => o.role_id)
        const newRoleIds = roleAssignments.map(ra => ra.role_id)
        const revokedRoleIds = originalRoleIds.filter(id => !newRoleIds.includes(id))
        const assignedRoleIds = newRoleIds.filter(id => !originalRoleIds.includes(id))

        if (assignedRoleIds.length > 0) {
          EventBus.emit({
            audit: {
              entityName: 'employee_role',
              entityId: employeeId,
              action: PlatformEvents.ROLE_ASSIGNED,
              performedBy: performerId,
            },
            timeline: {
              entityName: 'Employee',
              entityId: employeeId,
              action: `Assigned roles: ${assignedRoleIds.join(', ')}`,
              performedBy: performerId,
            }
          })
        }

        if (revokedRoleIds.length > 0) {
          EventBus.emit({
            audit: {
              entityName: 'employee_role',
              entityId: employeeId,
              action: PlatformEvents.ROLE_REVOKED,
              performedBy: performerId,
            },
            timeline: {
              entityName: 'Employee',
              entityId: employeeId,
              action: `Revoked roles: ${revokedRoleIds.join(', ')}`,
              performedBy: performerId,
            }
          })
        }

        if (assignedRoleIds.length === 0 && revokedRoleIds.length === 0) {
          // If only primary role changed
          EventBus.emit({
            audit: {
              entityName: 'employee_role',
              entityId: employeeId,
              action: PlatformEvents.ROLE_UPDATED,
              performedBy: performerId,
            },
            timeline: {
              entityName: 'Employee',
              entityId: employeeId,
              action: `Updated role assignments (primary role changed)`,
              performedBy: performerId,
            }
          })
        }
        EventBus.emit({
          notifications: [
            {
              title: 'Roles Updated',
              message: 'Your system roles and access privileges have been updated.',
              category: 'Security',
              priority: 'High',
              relatedModule: 'AccessControl',
              relatedEntityId: employeeId,
              createdBy: performerId,
              recipients: [employeeId],
            }
          ]
        })
      }

      return createdMappings
    } catch (err: any) {
      // Rollback to original mappings
      try {
        await EmployeeRoleRepository.deleteRolesForEmployee(employeeId)
        for (const orig of originalMappings) {
          await EmployeeRoleRepository.createEmployeeRole({
            employee_id: employeeId,
            role_id: orig.role_id,
            is_primary: orig.is_primary,
            created_at: orig.created_at
          })
        }
      } catch (rollbackErr: any) {
        console.error('[AccessControlService:assignEmployeeRoles] Rollback failed:', rollbackErr.message)
      }
      throw new Error(`Failed to assign employee roles: ${err.message}`)
    }
  }

  // =====================================================================
  // Role Permission Matrix Configuration
  // =====================================================================

  /**
   * Updates permission mappings for a role.
   * Transaction-safe: restores original mappings if any validation or insertion fails.
   */
  static async updateRolePermissions(
    roleId: string,
    permissions: { permission_id: string; scope: 'Own' | 'Team' | 'Department' | 'Organization' }[],
    performerId?: string
  ): Promise<RawRolePermission[]> {
    const role = await RoleRepository.getRoleById(roleId)
    if (!role) {
      throw new Error('Role not found.')
    }
    if (role.status !== 'Active') {
      throw new Error('Cannot map permissions to an inactive or archived role.')
    }

    // Capture original matrix mapping for rollback
    const originalMappings = await RolePermissionRepository.listPermissionsByRoleId(roleId)

    try {
      // Clear existing
      await RolePermissionRepository.deletePermissionsForRole(roleId)

      // Bulk create new entries
      const createdMappings: RawRolePermission[] = []
      for (const item of permissions) {
        const mapping = await RolePermissionRepository.createRolePermission({
          role_id: roleId,
          permission_id: item.permission_id,
          scope: item.scope,
          created_at: new Date().toISOString()
        })
        createdMappings.push(mapping)
      }

      // Emit Events
      if (performerId) {
        EventBus.emit({
          audit: {
            entityName: 'role_permission',
            entityId: roleId,
            action: PlatformEvents.PERMISSIONS_UPDATED,
            performedBy: performerId,
          },
          timeline: {
            entityName: 'Role',
            entityId: roleId,
            action: `Updated role permissions matrix for "${role.name}"`,
            performedBy: performerId,
          }
        })
      }

      return createdMappings
    } catch (err: any) {
      // Rollback mapping matrix
      try {
        await RolePermissionRepository.deletePermissionsForRole(roleId)
        for (const orig of originalMappings) {
          await RolePermissionRepository.createRolePermission({
            role_id: roleId,
            permission_id: orig.permission_id,
            scope: orig.scope,
            created_at: orig.created_at
          })
        }
      } catch (rollbackErr: any) {
        console.error('[AccessControlService:updateRolePermissions] Rollback failed:', rollbackErr.message)
      }
      throw new Error(`Failed to configure role permissions matrix: ${err.message}`)
    }
  }

  // =====================================================================
  // Permission Enforcement / Checks Logic
  // =====================================================================

  /**
   * Evaluates if an employee inherits a permission and calculates the maximum scope.
   * Returns: { hasAccess: boolean, scope: 'Own' | 'Team' | 'Department' | 'Organization' | null }
   */
  static async evaluatePermission(
    employeeId: string,
    permissionCode: string,
    overrideRoleIds?: string[]
  ): Promise<{
    hasAccess: boolean
    scope: 'Own' | 'Team' | 'Department' | 'Organization' | null
  }> {
    // 1. Fetch assigned employee roles
    const employeeRoles = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)

    // 2. Fetch active temporary acting assignments
    let actingRoleIds: string[] = []
    try {
      const assignments = await TemporaryActingAssignmentRepository.listAssignmentsByEmployee(employeeId)
      const today = new Date().toISOString().split('T')[0]
      const activeAssignments = assignments.filter(
        a => a.status === 'Active' && a.start_date <= today && a.end_date >= today
      )
      actingRoleIds = activeAssignments.map(a => a.acting_role_id)
    } catch (err) {
      console.error('[evaluatePermission] Failed to query acting assignments:', err)
    }

    // 3. Filter active roles list
    const roles = await RoleRepository.listRoles()
    const activeRoleIds = new Set(roles.filter(r => r.status === 'Active').map(r => r.role_id))
    
    // Combine regular and temporary acting roles
    let allAssignedRoleIds = [
      ...employeeRoles.map(er => er.role_id),
      ...actingRoleIds
    ].filter(roleId => activeRoleIds.has(roleId))

    if (overrideRoleIds) {
      allAssignedRoleIds = allAssignedRoleIds.filter(id => overrideRoleIds.includes(id))
    }

    if (allAssignedRoleIds.length === 0) {
      return { hasAccess: false, scope: null }
    }

    // 4. Find permission ID matching the target code
    const allPermissions = await PermissionRepository.listPermissions()
    const targetPerm = allPermissions.find(p => p.code === permissionCode && p.status === 'Active')
    if (!targetPerm) {
      return { hasAccess: false, scope: null }
    }

    // 5. Fetch permissions mapped to the user's active roles
    const mappings = await RolePermissionRepository.listAllRolePermissions()
    const matchingMappings = mappings.filter(
      m => allAssignedRoleIds.includes(m.role_id) && m.permission_id === targetPerm.permission_id
    )

    if (matchingMappings.length === 0) {
      return { hasAccess: false, scope: null }
    }

    // Calculate maximum scope precedence: Organization > Department > Team > Own
    const scopePrecedence = {
      Organization: 4,
      Department: 3,
      Team: 2,
      Own: 1
    }

    let highestScope: 'Own' | 'Team' | 'Department' | 'Organization' = 'Own'
    let highestPrecedence = 0

    matchingMappings.forEach(mapping => {
      const scopeVal = mapping.scope as 'Own' | 'Team' | 'Department' | 'Organization'
      const precedence = scopePrecedence[scopeVal] || 0
      if (precedence > highestPrecedence) {
        highestPrecedence = precedence
        highestScope = scopeVal
      }
    })

    return { hasAccess: true, scope: highestScope }
  }
}

import { OperationalOwnershipRepository, type OperationalOwnership, type OperationalOwnershipInsert } from '@/repositories/OperationalOwnershipRepository'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import { AccessControlService } from '@/services/AccessControlService'

export class OwnershipService {
  /**
   * Transfers ownership of a business object to a new owner.
   */
  static async transferOwnership(
    entityType: string,
    entityId: string,
    newOwnerId: string,
    performerId: string,
    ownershipType: 'Direct' | 'Temporary' | 'Department' | 'Acting' = 'Direct',
    endDate?: string
  ): Promise<OperationalOwnership> {
    // 1. Enforce permission verification
    await this.verifyTransferPermission(performerId)

    // 2. Enforce CEO Protection rules
    const bootstrapCeoId = await OrgInitializationRepository.getBootstrapCeoId()
    if (entityType === 'employee' && entityId === bootstrapCeoId) {
      throw new Error('Governance Error: Bootstrap CEO ownership cannot be transferred or removed.')
    }

    // 3. Mark previous ownership active flag as inactive
    const existing = await OperationalOwnershipRepository.getActiveOwnershipForEntity(entityType, entityId)
    const oldOwnerId = existing?.owner_id || null

    if (existing) {
      if (existing.owner_id === newOwnerId) {
        throw new Error('New owner is already the active owner of this operational object.')
      }
      await OperationalOwnershipRepository.updateOwnership(existing.ownership_id, {
        is_active: false,
        end_date: new Date().toISOString()
      })
    }

    // 4. Create new ownership record
    const ownership = await OperationalOwnershipRepository.createOwnership({
      entity_type: entityType,
      entity_id: entityId,
      owner_id: newOwnerId,
      ownership_type: ownershipType,
      assigned_by: performerId,
      start_date: new Date().toISOString(),
      end_date: endDate || null,
      is_active: true
    })

    // 5. Emit Events to the centralized History logs
    EventBus.emit({
      audit: {
        entityName: 'operational_ownership',
        entityId: ownership.ownership_id,
        action: PlatformEvents.TASK_UPDATED, // Map to status change / updates
        performedBy: performerId,
        oldValues: oldOwnerId ? { owner_id: oldOwnerId } : null,
        newValues: { owner_id: newOwnerId },
        remarks: `Transferred ownership of ${entityType} ${entityId} to ${newOwnerId}. Type: ${ownershipType}`
      },
      timeline: {
        entityName: entityType,
        entityId: entityId,
        action: `Ownership Transferred`,
        performedBy: performerId,
        remarks: `Ownership type: ${ownershipType}`
      },
      notifications: [
        {
          title: 'Ownership Assigned',
          message: `You have been assigned as the owner of ${entityType} object.`,
          category: 'System',
          relatedModule: 'Operations',
          relatedEntityId: entityId,
          createdBy: performerId,
          recipients: [newOwnerId]
        }
      ]
    })

    return ownership
  }

  /**
   * Retrieves the current owner for a target business object.
   */
  static async getOwner(entityType: string, entityId: string): Promise<string | null> {
    const ownership = await OperationalOwnershipRepository.getActiveOwnershipForEntity(entityType, entityId)
    return ownership?.owner_id || null
  }

  // =========================================================================
  // Permission Validators
  // =========================================================================

  private static async verifyTransferPermission(performerId: string): Promise<void> {
    const rolesList = await EmployeeRoleRepository.listRolesByEmployeeId(performerId)
    const activeRoleIds = rolesList.map(r => r.role_id)
    const evaluation = await AccessControlService.evaluatePermission(performerId, 'task.assign', activeRoleIds)

    if (!evaluation.hasAccess) {
      throw new Error('Governance Error: You do not have permission to transfer ownership.')
    }
  }
}

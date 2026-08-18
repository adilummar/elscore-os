import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

export class DelegationService {
  /**
   * Creates a new temporary acting assignment delegation.
   */
  static async createDelegation(
    employeeId: string,
    actingRoleId: string,
    startDate: string,
    endDate: string,
    performerId: string
  ): Promise<any> {
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (end < start) {
      throw new Error('End date cannot be before start date.')
    }

    const assignment = await TemporaryActingAssignmentRepository.createAssignment({
      employee_id: employeeId,
      acting_role_id: actingRoleId,
      start_date: startDate,
      end_date: endDate,
      status: 'Active'
    })

    // Log delegation start in history
    EventBus.emit({
      audit: {
        entityName: 'temporary_acting_assignment',
        entityId: assignment.temporary_acting_assignment_id,
        action: PlatformEvents.TEMPORARY_ACTING_ASSIGNMENT_UPDATED,
        performedBy: performerId,
        remarks: `Delegation created for employee ${employeeId} to role ${actingRoleId} from ${startDate} to ${endDate}.`
      },
      timeline: {
        entityName: 'Employee',
        entityId: employeeId,
        action: `Temporary Role Delegated`,
        performedBy: performerId,
        remarks: `Acting Role: ${actingRoleId}`
      }
    })

    return assignment
  }

  /**
   * Scans active delegation configs and automatically expires those whose end_date has passed.
   */
  static async checkAndExpireDelegations(): Promise<number> {
    const assignments = await TemporaryActingAssignmentRepository.listAllAssignments()
    const today = new Date().toISOString().split('T')[0]
    let expiredCount = 0

    for (const record of assignments) {
      if (record.status === 'Active' && record.end_date < today) {
        await TemporaryActingAssignmentRepository.updateAssignment(record.temporary_acting_assignment_id, {
          status: 'Expired',
        })
        expiredCount++

        // Log expiry
        EventBus.emit({
          audit: {
            entityName: 'temporary_acting_assignment',
            entityId: record.temporary_acting_assignment_id,
            action: PlatformEvents.TEMPORARY_ACTING_ASSIGNMENT_EXPIRED,
            performedBy: '00000000-0000-0000-0000-000000000000',
            remarks: `Acting assignment automatically expired.`
          },
          timeline: {
            entityName: 'Employee',
            entityId: record.employee_id,
            action: `Acting Role Expired`,
            performedBy: '00000000-0000-0000-0000-000000000000',
            remarks: `Automatically expired delegation for role ${record.acting_role_id}.`
          }
        })
      }
    }
    return expiredCount
  }
}

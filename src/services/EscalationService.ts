import { OperationalAssignmentRepository, type OperationalAssignment } from '@/repositories/OperationalAssignmentRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

export class EscalationService {
  /**
   * Scans active assignments, checks if SLA deadline has passed, and escalates.
   */
  static async checkEscalations(): Promise<void> {
    const allAssignments = await OperationalAssignmentRepository.listAllAssignments()
    const now = new Date()

    const overdue = allAssignments.filter(
      a => ['Assigned', 'Accepted'].includes(a.status) && a.sla_due_at && new Date(a.sla_due_at) < now
    )

    for (const assignment of overdue) {
      try {
        await this.escalateAssignment(assignment)
      } catch (err: any) {
        console.error(`[EscalationService:checkEscalations] Failed to escalate ${assignment.assignment_id}:`, err.message)
      }
    }
  }

  /**
   * Escalates a target overdue assignment.
   */
  private static async escalateAssignment(assignment: OperationalAssignment): Promise<void> {
    const nowStr = new Date().toISOString()

    // 1. Resolve manager or escalation target
    const targetEmployeeId = await this.resolveEscalationTarget(assignment.assigned_to)

    // 2. Update assignment status in database
    await OperationalAssignmentRepository.updateAssignment(assignment.assignment_id, {
      status: 'Escalated',
      escalated_at: nowStr,
      reason: `SLA Breached: Overdue since ${assignment.sla_due_at}`
    })

    // 3. Emit platform events and notifications to target recipient
    EventBus.emit({
      audit: {
        entityName: 'operational_assignment',
        entityId: assignment.assignment_id,
        action: PlatformEvents.TASK_STATUS_CHANGED,
        performedBy: assignment.assigned_to,
        remarks: `Assignment SLA breached. Escalated to ${targetEmployeeId}`
      },
      timeline: {
        entityName: assignment.entity_type,
        entityId: assignment.entity_id,
        action: `Escalated`,
        performedBy: assignment.assigned_to,
        remarks: `Overdue SLA deadline breached: ${assignment.sla_due_at}`
      },
      notifications: [
        {
          title: 'Escalation Triggered',
          message: `Overdue SLA Breached: ${assignment.entity_type} assigned to employee has been escalated.`,
          category: 'Approval',
          priority: 'Critical',
          relatedModule: 'Operations',
          relatedEntityId: assignment.entity_id,
          createdBy: assignment.assigned_to,
          recipients: [targetEmployeeId]
        }
      ]
    })
  }

  /**
   * Resolves who to escalate the task/assignment to.
   * Default: goes to active immediate manager. If no manager, goes to CEO.
   */
  private static async resolveEscalationTarget(assigneeId: string): Promise<string> {
    const rel = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(assigneeId)
    if (rel?.manager_id) {
      return rel.manager_id
    }

    // Fallback: Resolve root of organization hierarchy dynamically (null manager_id)
    const activeRels = await ReportingRelationshipRepository.getActiveRelationships()
    const rootRel = activeRels.find(rel => rel.manager_id === null)
    if (rootRel) {
      return rootRel.employee_id
    }

    // Default to assignee if fallback fails
    return assigneeId;
  }
}

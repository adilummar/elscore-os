import { OperationalAssignmentRepository, type OperationalAssignment, type OperationalAssignmentInsert } from '@/repositories/OperationalAssignmentRepository'
import { OperationalOwnershipRepository } from '@/repositories/OperationalOwnershipRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { AccessControlService } from '@/services/AccessControlService'

export class AssignmentService {
  /**
   * Assigns a polymorphic operational object to an employee.
   * Performs hierarchy-based authorization validation.
   */
  static async assign(
    entityType: string,
    entityId: string,
    assignedTo: string,
    assignedBy: string,
    priority: 'Low' | 'Normal' | 'High' | 'Critical' = 'Normal',
    slaMinutes?: number,
    reason?: string,
    bypassAuth = false
  ): Promise<OperationalAssignment> {
    // 1. Authorize assignment (verify permissions & hierarchy)
    if (!bypassAuth) {
      await this.validateAssignmentAuthority(assignedBy, assignedTo)
    }

    // 2. Resolve SLA date if timeout is provided
    let slaDueAt: string | null = null
    if (slaMinutes) {
      slaDueAt = new Date(Date.now() + slaMinutes * 60 * 1000).toISOString()
    } else {
      // Apply defaults based on priority: Critical = 4 hours, High = 24 hours, Normal = 72 hours
      const offset = priority === 'Critical' ? 4 : (priority === 'High' ? 24 : 72)
      slaDueAt = new Date(Date.now() + offset * 60 * 60 * 1000).toISOString()
    }

    // 3. Mark previous active assignment for this entity as replaced
    const existing = await OperationalAssignmentRepository.getActiveAssignmentForEntity(entityType, entityId)
    if (existing) {
      await OperationalAssignmentRepository.updateAssignment(existing.assignment_id, {
        status: 'Completed',
        completed_at: new Date().toISOString(),
        reason: 'Reassigned to new owner'
      })
    }

    // 4. Resolve owner from OperationalOwnership or default to assigned_by
    const ownerRecord = await OperationalOwnershipRepository.getActiveOwnershipForEntity(entityType, entityId)
    const ownerId = ownerRecord?.owner_id || assignedBy

    // 5. Create new operational assignment
    const assignment = await OperationalAssignmentRepository.createAssignment({
      entity_type: entityType,
      entity_id: entityId,
      assigned_by: assignedBy,
      assigned_to: assignedTo,
      status: 'Assigned',
      priority,
      sla_due_at: slaDueAt,
      reason: reason || null
    })

    // 6. Emit Central Platform Event Bus notifications and timeline entries
    EventBus.emit({
      audit: {
        entityName: 'operational_assignment',
        entityId: assignment.assignment_id,
        action: PlatformEvents.TASK_UPDATED, // Reuse platform action or custom mapping
        performedBy: assignedBy,
        remarks: `Assigned ${entityType} ${entityId} to ${assignedTo}. Priority: ${priority}`
      },
      timeline: {
        entityName: entityType.charAt(0).toUpperCase() + entityType.slice(1),
        entityId: entityId,
        action: `Assigned to employee`,
        performedBy: assignedBy,
        remarks: `SLA Deadline: ${slaDueAt}`
      },
      notifications: [
        {
          title: `New Assignment: ${entityType}`,
          message: `You have been assigned a new operational ${entityType}.`,
          category: 'Task',
          priority: priority === 'Critical' ? 'Critical' : (priority === 'High' ? 'High' : 'Normal'),
          relatedModule: 'Operations',
          relatedEntityId: entityId,
          createdBy: assignedBy,
          recipients: [assignedTo]
        }
      ]
    })

    return assignment
  }

  /**
   * Reassigns an existing assignment to another employee.
   */
  static async reassign(
    assignmentId: string,
    newAssignedTo: string,
    performerId: string,
    reason: string
  ): Promise<OperationalAssignment> {
    const assignment = await OperationalAssignmentRepository.getAssignmentById(assignmentId)
    if (!assignment) {
      throw new Error('Assignment not found.')
    }

    // Block reassignment of final closed states
    if (['Completed', 'Cancelled'].includes(assignment.status)) {
      throw new Error(`Cannot reassign an assignment in final ${assignment.status} state.`)
    }

    // Validate authority to perform this transition
    await this.validateAssignmentAuthority(performerId, newAssignedTo)

    const oldAssignedTo = assignment.assigned_to

    // Update assignment record status to Completed as it is replaced, then create a new assignment
    const updatedPrev = await OperationalAssignmentRepository.updateAssignment(assignmentId, {
      status: 'Completed',
      completed_at: new Date().toISOString(),
      reason: `Reassigned by performer: ${reason}`
    })

    // Create the new assignment under the same entity context
    const newAssignment = await OperationalAssignmentRepository.createAssignment({
      entity_type: assignment.entity_type,
      entity_id: assignment.entity_id,
      assigned_by: performerId,
      assigned_to: newAssignedTo,
      status: 'Assigned',
      priority: assignment.priority,
      sla_due_at: assignment.sla_due_at,
      reason: `Reassignment replacement: ${reason}`
    })

    // Log the reassignment step in history to preserve timeline
    EventBus.emit({
      audit: {
        entityName: 'operational_assignment',
        entityId: newAssignment.assignment_id,
        action: PlatformEvents.TASK_UPDATED,
        performedBy: performerId,
        oldValues: { assigned_to: oldAssignedTo },
        newValues: { assigned_to: newAssignedTo },
        remarks: `Reassigned assignment ${assignmentId} from ${oldAssignedTo} to ${newAssignedTo}. Reason: ${reason}`
      },
      timeline: {
        entityName: assignment.entity_type,
        entityId: assignment.entity_id,
        action: `Reassigned`,
        performedBy: performerId,
        remarks: `Transferred assignment from preceding employee to new assignee.`
      },
      notifications: [
        {
          title: `Assignment Transferred`,
          message: `Reassigned: ${assignment.entity_type} has been assigned to you.`,
          category: 'Task',
          relatedModule: 'Operations',
          relatedEntityId: assignment.entity_id,
          createdBy: performerId,
          recipients: [newAssignedTo]
        }
      ]
    })

    return newAssignment
  }

  /**
   * Updates assignment status (Accept, Reject, Complete, Cancel, Reopen)
   */
  static async updateStatus(
    assignmentId: string,
    newStatus: 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled' | 'Reopened',
    performerId: string,
    remarks?: string
  ): Promise<OperationalAssignment> {
    const assignment = await OperationalAssignmentRepository.getAssignmentById(assignmentId)
    if (!assignment) {
      throw new Error('Assignment not found.')
    }

    const currentStatus = assignment.status

    // Completed & Cancelled status are read-only except for reopening by authorized users
    if (['Completed', 'Cancelled'].includes(currentStatus) && newStatus !== 'Reopened') {
      throw new Error(`Completed assignments are read-only and cannot transition to ${newStatus}.`)
    }

    // Handle reopening logic
    if (newStatus === 'Reopened') {
      // Reopen requires performer to report as Manager or CEO
      const isAuthorized = await this.checkIsManagerOrCEO(performerId, assignment.assigned_to)
      if (!isAuthorized) {
        throw new Error('Only the manager or CEO can reopen completed assignments.')
      }
    }

    const updates: Partial<Omit<OperationalAssignment, 'assignment_id' | 'created_at'>> = {
      status: newStatus === 'Reopened' ? 'Assigned' : newStatus
    }

    const nowStr = new Date().toISOString()
    if (newStatus === 'Accepted') updates.accepted_at = new Date()
    if (newStatus === 'Rejected') updates.rejected_at = new Date()
    if (newStatus === 'Completed') updates.completed_at = new Date()
    if (newStatus === 'Cancelled') updates.cancelled_at = new Date()

    if (remarks) updates.reason = remarks

    const updated = await OperationalAssignmentRepository.updateAssignment(assignmentId, updates)

    // Rejected assignments must return to the assigner
    if (newStatus === 'Rejected') {
      await OperationalAssignmentRepository.createAssignment({
        entity_type: assignment.entity_type,
        entity_id: assignment.entity_id,
        assigned_by: performerId,
        assigned_to: assignment.assigned_by,
        status: 'Assigned',
        priority: assignment.priority,
        reason: `Rejected assignment returned: ${remarks || 'None'}`
      })
    }

    // Trigger platform notifications & audit timeline logs
    EventBus.emit({
      audit: {
        entityName: 'operational_assignment',
        entityId: assignmentId,
        action: PlatformEvents.TASK_STATUS_CHANGED,
        performedBy: performerId,
        remarks: `Updated status from ${currentStatus} to ${newStatus}. Remarks: ${remarks || 'None'}`
      },
      timeline: {
        entityName: assignment.entity_type,
        entityId: assignment.entity_id,
        action: `Status changed to ${newStatus}`,
        performedBy: performerId,
        remarks: remarks
      },
      notifications: [
        {
          title: `Assignment status update: ${newStatus}`,
          message: `The assignment for ${assignment.entity_type} is now ${newStatus}.`,
          category: 'Task',
          relatedModule: 'Operations',
          relatedEntityId: assignment.entity_id,
          createdBy: performerId,
          recipients: [assignment.assigned_by, assignment.assigned_to].filter(id => id !== performerId)
        }
      ]
    })

    return updated
  }

  // =========================================================================
  // Authorization Guards & Hierarchy Validators
  // =========================================================================

  private static async validateAssignmentAuthority(performerId: string, assigneeId: string): Promise<void> {
    const rolesList = await EmployeeRoleRepository.listRolesByEmployeeId(performerId)
    let actingRoleIds: string[] = []
    try {
      const assignments = await TemporaryActingAssignmentRepository.listAssignmentsByEmployee(performerId)
      const today = new Date().toISOString().split('T')[0]
      const activeAssignments = assignments.filter(
        (a: any) => a.status === 'Active' && a.start_date <= today && a.end_date >= today
      )
      actingRoleIds = activeAssignments.map((a: any) => a.acting_role_id)
    } catch (e) {}

    const combinedRoleIds = [...rolesList.map(r => r.role_id), ...actingRoleIds]
    const evaluation = await AccessControlService.evaluatePermission(performerId, 'task.assign', combinedRoleIds)
    
    if (!evaluation.hasAccess || !evaluation.scope) {
      throw new Error('Unauthorized access: missing capability "task.assign".')
    }

    const scope = evaluation.scope

    if (scope === 'Organization') {
      return
    }

    if (scope === 'Department') {
      const performerAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(performerId)
      const assigneeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(assigneeId)
      if (performerAssignment && assigneeAssignment && performerAssignment.department_id === assigneeAssignment.department_id) {
        return
      }
      const isUnderHierarchy = await this.checkIsUnderHierarchy(assigneeId, performerId)
      if (isUnderHierarchy) {
        return
      }
      throw new Error('Department scope authority: You can only assign tasks within your department hierarchy.')
    }

    if (scope === 'Team') {
      const rel = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(assigneeId)
      if (rel?.manager_id === performerId) {
        return
      }
      throw new Error('Team scope authority: You can only assign tasks to your direct subordinates.')
    }

    if (scope === 'Own') {
      if (performerId === assigneeId) {
        return
      }
      throw new Error('Own scope authority: You can only assign tasks to yourself.')
    }

    throw new Error('Governance Error: You do not have authority to assign work to this employee.')
  }

  /**
   * Calculates active workload count (open assignments) for an employee.
   */
  static async getLiveWorkload(employeeId: string): Promise<number> {
    const list = await OperationalAssignmentRepository.listAssignmentsForEmployee(employeeId)
    const active = list.filter(a => ['Assigned', 'Accepted', 'Escalated'].includes(a.status))
    return active.length
  }

  private static async checkUserHasRole(employeeId: string, roleName: string): Promise<boolean> {
    const rolesList = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
    const allRoles = await RoleRepository.listRoles()
    return rolesList.some((er: any) => {
      const r = allRoles.find(role => role.role_id === er.role_id)
      return r?.name === roleName && r?.status === 'Active'
    })
  }

  private static async checkIsDepartmentHead(employeeId: string): Promise<boolean> {
    const rolesList = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
    const allRoles = await RoleRepository.listRoles()
    return rolesList.some((er: any) => {
      const r = allRoles.find(role => role.role_id === er.role_id)
      return r ? r.name.toLowerCase().includes('head') || r.name.toLowerCase().includes('manager') : false
    })
  }

  private static async checkIsManagerOrCEO(performerId: string, employeeId: string): Promise<boolean> {
    // Direct reporting check
    const rel = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(employeeId)
    if (rel?.manager_id === performerId) return true

    // Hierarchical ancestor check
    const isUnderHierarchy = await this.checkIsUnderHierarchy(employeeId, performerId)
    if (isUnderHierarchy) return true

    // Or check if performer has Organization scope for task.update
    const rolesList = await EmployeeRoleRepository.listRolesByEmployeeId(performerId)
    const evaluation = await AccessControlService.evaluatePermission(performerId, 'task.update', rolesList.map(r => r.role_id))
    return evaluation.hasAccess && evaluation.scope === 'Organization'
  }

  private static async checkIsUnderHierarchy(employeeId: string, managerId: string): Promise<boolean> {
    let currentId = employeeId
    const visited = new Set<string>()
    while (currentId) {
      if (currentId === managerId) return true
      if (visited.has(currentId)) break
      visited.add(currentId)
      const rel = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(currentId)
      currentId = rel?.manager_id || ''
    }
    return false
  }
}

import { OperationalApprovalRepository, type OperationalApproval, type OperationalApprovalHistory } from '@/repositories/OperationalApprovalRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

export class ApprovalService {
  /**
   * Submits a new business object for approval with a dynamically resolved manager chain.
   */
  static async submitHierarchical(
    entityType: string,
    entityId: string,
    submittedBy: string,
    levels: number = 1
  ): Promise<OperationalApproval> {
    const chain: string[] = []
    let currentEmployeeId = submittedBy

    for (let i = 0; i < levels; i++) {
      const relationship = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(currentEmployeeId)
      if (relationship && relationship.manager_id) {
        chain.push(relationship.manager_id)
        currentEmployeeId = relationship.manager_id
      } else {
        // If hierarchy breaks, route remaining levels to CEO
        const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
        if (ceoId && !chain.includes(ceoId) && ceoId !== submittedBy) {
          chain.push(ceoId)
        }
        break
      }
    }

    // Default fallback to CEO if chain remains empty
    if (chain.length === 0) {
      const ceoId = await OrgInitializationRepository.getBootstrapCeoId()
      if (ceoId && ceoId !== submittedBy) {
        chain.push(ceoId)
      } else {
        throw new Error('Could not resolve any reporting manager or CEO approver in hierarchy.')
      }
    }

    return this.submit(entityType, entityId, submittedBy, chain)
  }

  /**
   * Submits a new business object for approval.
   */
  static async submit(
    entityType: string,
    entityId: string,
    submittedBy: string,
    approvalChain: string[]
  ): Promise<OperationalApproval> {
    if (approvalChain.length === 0) {
      throw new Error('Approval chain must contain at least one recipient.')
    }

    const existing = await OperationalApprovalRepository.getActiveApprovalForEntity(entityType, entityId)
    if (existing) {
      throw new Error('An active approval request already exists for this business object.')
    }

    const firstApprover = approvalChain[0]

    // Create approval record
    const approval = await OperationalApprovalRepository.createApproval({
      entity_type: entityType,
      entity_id: entityId,
      submitted_by: submittedBy,
      current_approver_id: firstApprover,
      current_level: 1,
      max_levels: approvalChain.length,
      approval_chain: approvalChain,
      status: 'Submitted'
    })

    // Log the step in history
    await OperationalApprovalRepository.logApprovalHistory({
      approval_id: approval.approval_id,
      level: 1,
      approver_id: submittedBy,
      action: 'Submit',
      remarks: 'Initial submission of workflow approval request.'
    })

    // Notify the first approver
    EventBus.emit({
      audit: {
        entityName: 'operational_approval',
        entityId: approval.approval_id,
        action: PlatformEvents.TASK_CREATED,
        performedBy: submittedBy,
        remarks: `Submitted ${entityType} for approval. Initiator: ${submittedBy}`
      },
      timeline: {
        entityName: entityType,
        entityId: entityId,
        action: `Submitted for approval`,
        performedBy: submittedBy
      },
      notifications: [
        {
          title: 'Approval Request Pending',
          message: `A workflow approval request for ${entityType} is pending your review.`,
          category: 'Approval',
          priority: 'High',
          relatedModule: 'Operations',
          relatedEntityId: entityId,
          createdBy: submittedBy,
          recipients: [firstApprover]
        }
      ]
    })

    return approval
  }

  /**
   * Processes a single step in the approval workflow.
   */
  static async processStep(
    approvalId: string,
    action: 'Approve' | 'Reject' | 'Return' | 'Cancel',
    performerId: string,
    remarks?: string
  ): Promise<OperationalApproval> {
    const approval = await OperationalApprovalRepository.getApprovalById(approvalId)
    if (!approval) {
      throw new Error('Approval request not found.')
    }

    if (approval.status !== 'Submitted') {
      throw new Error(`Approval request has already been finalized with status ${approval.status}.`)
    }

    // Verify performer is the active approver (or check CEO override)
    if (approval.current_approver_id !== performerId) {
      throw new Error('Governance Error: You are not authorized to process this approval step.')
    }

    const currentLevel = approval.current_level
    const chain = approval.approval_chain as string[] | null

    let nextStatus: 'Submitted' | 'Approved' | 'Rejected' | 'Returned' | 'Cancelled' | 'Escalated' = approval.status
    let nextApprover: string | null = approval.current_approver_id
    let nextLevel: number = approval.current_level

    if (action === 'Approve') {
      if (currentLevel < approval.max_levels) {
        // Advance to next recipient in chain
        nextLevel = currentLevel + 1
        nextApprover = chain ? chain[nextLevel - 1] : null
      } else {
        // Final approval reached
        nextStatus = 'Approved'
        nextApprover = null
      }
    } else if (action === 'Reject') {
      nextStatus = 'Rejected'
      nextApprover = null
    } else if (action === 'Return') {
      if (currentLevel > 1) {
        // Move back to preceding approver
        nextLevel = currentLevel - 1
        nextApprover = chain ? chain[nextLevel - 1] : null
      } else {
        // Return back to initiator
        nextStatus = 'Returned'
        nextApprover = approval.submitted_by
      }
    } else if (action === 'Cancel') {
      nextStatus = 'Cancelled'
      nextApprover = null
    }

    // Update approval record
    const updated = await OperationalApprovalRepository.updateApproval(approvalId, {
      status: nextStatus,
      current_approver_id: nextApprover,
      current_level: nextLevel,
      remarks: remarks || null
    })

    // Log step history
    await OperationalApprovalRepository.logApprovalHistory({
      approval_id: approvalId,
      level: currentLevel,
      approver_id: performerId,
      action,
      remarks: remarks || null
    })

    // Notify targets
    const notificationList: any[] = []
    if (nextApprover) {
      notificationList.push({
        title: 'Pending Approval Step',
        message: `Approval request for ${approval.entity_type} requires your review (Level ${nextLevel}).`,
        category: 'Approval',
        relatedModule: 'Operations',
        relatedEntityId: approval.entity_id,
        createdBy: performerId,
        recipients: [nextApprover]
      })
    } else {
      // Finalized notify initiator
      notificationList.push({
        title: `Approval Request ${nextStatus}`,
        message: `Your approval request for ${approval.entity_type} has been ${nextStatus}.`,
        category: 'Approval',
        relatedModule: 'Operations',
        relatedEntityId: approval.entity_id,
        createdBy: performerId,
        recipients: [approval.submitted_by]
      })
    }

    EventBus.emit({
      audit: {
        entityName: 'operational_approval',
        entityId: approvalId,
        action: PlatformEvents.TASK_STATUS_CHANGED,
        performedBy: performerId,
        remarks: `Processed approval step. Action: ${action}. Level: ${currentLevel}`
      },
      timeline: {
        entityName: approval.entity_type,
        entityId: approval.entity_id,
        action: `Approval: ${action}`,
        performedBy: performerId,
        remarks
      },
      notifications: notificationList
    })

    return updated
  }
}

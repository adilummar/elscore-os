import { OperationalAssignmentRepository, type OperationalAssignment } from '@/repositories/OperationalAssignmentRepository'
import { OperationalApprovalRepository, type OperationalApproval } from '@/repositories/OperationalApprovalRepository'
import { PlatformService } from '@/services/PlatformService'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'

export interface WorkQueueSummary {
  myAssignments: OperationalAssignment[]
  myTasks: OperationalAssignment[]
  myApprovals: OperationalApproval[]
  myNotificationsCount: number
  overdueWork: OperationalAssignment[]
  todayWork: OperationalAssignment[]
  upcomingWork: OperationalAssignment[]
  blockedWork: OperationalAssignment[]
  counts: {
    assignments: number
    tasks: number
    approvals: number
    overdue: number
    today: number
    upcoming: number
    blocked: number
  }
}

export class WorkQueueService {
  /**
   * Retrieves aggregated lists and counts for an employee's "My Work" workspace.
   */
  static async getMyWork(employeeId: string, departmentIdFilter?: string): Promise<WorkQueueSummary> {
    const todayStr = new Date().toISOString().split('T')[0]
    const now = new Date()

    // 1. Fetch active assignments and approvals in parallel
    const [allAssignments, approvals, inbox] = await Promise.all([
      OperationalAssignmentRepository.listAssignmentsForEmployee(employeeId),
      OperationalApprovalRepository.listApprovalsForApprover(employeeId),
      PlatformService.getInbox(employeeId, { isRead: false })
    ])

    // Apply department filtering if specified
    let assignments = allAssignments
    if (departmentIdFilter) {
      // Query active employee assignment to match target department structure
      const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(employeeId)
      if (activeAssignment?.department_id !== departmentIdFilter) {
        // Filter out items that do not match target department scope
        assignments = allAssignments.filter(a => a.entity_type === 'task') // Tasks keep department association
      }
    }

    // 2. Sort assignments by priority (Critical > High > Normal > Low)
    const priorityWeight = { Critical: 4, High: 3, Normal: 2, Low: 1 }
    const sortAssignments = (list: OperationalAssignment[]) => {
      return [...list].sort((a, b) => {
        const wA = priorityWeight[a.priority as keyof typeof priorityWeight] || 2
        const wB = priorityWeight[b.priority as keyof typeof priorityWeight] || 2
        if (wA !== wB) return wB - wA
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      })
    }

    // 3. Categorize assignments into appropriate queues
    const myAssignments = sortAssignments(assignments.filter(a => ['Assigned', 'Accepted', 'Escalated', 'Reopened'].includes(a.status)))
    const myTasks = myAssignments.filter(a => a.entity_type === 'task')
    const myApprovals = approvals.filter(a => a.status === 'Submitted')

    const overdueWork = myAssignments.filter(a => a.sla_due_at && new Date(a.sla_due_at) < now)
    const todayWork = myAssignments.filter(a => {
      if (!a.sla_due_at) return false
      const dueStr = (a.sla_due_at instanceof Date ? a.sla_due_at.toISOString() : a.sla_due_at as string).split('T')[0]
      return dueStr === todayStr
    })
    const upcomingWork = myAssignments.filter(a => a.sla_due_at && new Date(a.sla_due_at) > now)
    const blockedWork = myAssignments.filter(a => a.status === 'Cancelled' || a.reason?.toLowerCase().includes('block'))

    const unreadNotificationsCount = inbox.length

    return {
      myAssignments,
      myTasks,
      myApprovals,
      myNotificationsCount: unreadNotificationsCount,
      overdueWork,
      todayWork,
      upcomingWork,
      blockedWork,
      counts: {
        assignments: myAssignments.length,
        tasks: myTasks.length,
        approvals: myApprovals.length,
        overdue: overdueWork.length,
        today: todayWork.length,
        upcoming: upcomingWork.length,
        blocked: blockedWork.length
      }
    }
  }

  /**
   * Retrieves active workload metrics for a target employee.
   */
  static async getWorkload(employeeId: string): Promise<number> {
    const assignments = await OperationalAssignmentRepository.listAssignmentsForEmployee(employeeId)
    return assignments.filter(a => ['Assigned', 'Accepted', 'Escalated', 'Reopened'].includes(a.status)).length
  }
}

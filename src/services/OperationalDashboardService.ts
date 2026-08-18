import { WorkQueueService } from '@/services/WorkQueueService'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { TaskRepository } from '@/repositories/TaskRepository'
import { OperationalAssignmentRepository } from '@/repositories/OperationalAssignmentRepository'
import { OperationalApprovalRepository } from '@/repositories/OperationalApprovalRepository'
import { AccessControlService } from '@/services/AccessControlService'
import prisma from '@/lib/db/prisma'

export interface OperationalDashboardStats {
  workloadCount: number
  notificationsCount: number
  approvalsCount: number
  overdueCount: number
  dashboardType: 'Organization' | 'Department' | 'Own'
  departmentName: string | null
  primaryRoleName: string | null
  dashboardWidgets: string[]
}

export interface OperationalHealthStats {
  loggedInEmployees: number
  activeWorkforce: number
  idleEmployees: number
  overdueWork: number
  todayRevenue: number
  todayAdmissions: number
  todayDemos: number
  pendingApprovals: number
  criticalAlerts: number
  activeEmployeesCount: number
  pendingApprovalsCount: number
  overdueTasksCount: number
  slaBreachesCount: number
  pendingCheckoutApprovals: any[]
  departmentHealth: any[]
}

export class OperationalDashboardService {
  /**
   * Generates dynamic operational statistics and widget mappings based on
   * user permissions and work queues.
   */
  static async getDashboardStats(employeeId: string): Promise<OperationalDashboardStats> {
    const work = await WorkQueueService.getMyWork(employeeId)
    const empAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(employeeId)
    const departmentId = empAssignment?.department_id || null
    const departmentName = empAssignment ? (empAssignment as any).department_name || 'Operations' : null

    // Determine dashboard type using capability-based checks
    const hasOrgAccess = await AccessControlService.evaluatePermission(employeeId, 'dashboard.organization')
    const hasDeptAccess = await AccessControlService.evaluatePermission(employeeId, 'dashboard.department')

    let dashboardType: 'Organization' | 'Department' | 'Own' = 'Own'
    if (hasOrgAccess.hasAccess) {
      dashboardType = 'Organization'
    } else if (hasDeptAccess.hasAccess) {
      dashboardType = 'Department'
    }

    // Resolve primary role name
    const employeeRoles = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
    const primaryRoleMapping = employeeRoles.find((er: any) => er.is_primary)
    let primaryRoleName: string | null = null

    if (primaryRoleMapping) {
      const role = await RoleRepository.getRoleById(primaryRoleMapping.role_id)
      primaryRoleName = role?.name || null
    }

    // Dynamic widget lists based on dashboard context capabilities
    const widgets: string[] = ['MyWorkWidget', 'ActivityFeed']
    
    if (dashboardType === 'Organization') {
      widgets.push('RevenueKpisWidget')
      widgets.push('WorkforceClockWidget')
      widgets.push('TaskManagementWidget')
      widgets.push('QuickActionsWidget')
      widgets.push('OperationalHealthWidget')
    } else if (dashboardType === 'Department') {
      widgets.push('WorkforceClockWidget')
      widgets.push('TaskManagementWidget')
      widgets.push('QuickActionsWidget')
    }

    // Dynamic counts based on context
    let workloadCount = work.counts.assignments
    let approvalsCount = work.counts.approvals
    let overdueCount = work.counts.overdue

    if (dashboardType === 'Organization') {
      const allAssignments = await OperationalAssignmentRepository.listAllAssignments()
      workloadCount = allAssignments.filter(a => ['Assigned', 'Accepted', 'Escalated'].includes(a.status)).length
      overdueCount = allAssignments.filter(
        a => ['Assigned', 'Accepted'].includes(a.status) && a.sla_due_at && new Date(a.sla_due_at) < new Date()
      ).length
      
      const approvalsCountDb = await prisma.operational_approval.count({
        where: { status: 'Submitted' }
      })
      approvalsCount = approvalsCountDb || 0
    } else if (dashboardType === 'Department' && departmentId) {
      // Filter department assignments/tasks
      const allAssignments = await OperationalAssignmentRepository.listAllAssignments()
      // Resolve employees in department
      const deptAssignments = await EmploymentAssignmentRepository.getActiveAssignments()
      const deptEmployeeIds = new Set(
        deptAssignments.filter((a: any) => a.department_id === departmentId && a.is_active).map((a: any) => a.employee_id)
      )

      workloadCount = allAssignments.filter(
        (a: any) => ['Assigned', 'Accepted', 'Escalated'].includes(a.status) && deptEmployeeIds.has(a.assigned_to)
      ).length

      overdueCount = allAssignments.filter(
        (a: any) => ['Assigned', 'Accepted'].includes(a.status) && a.sla_due_at && new Date(a.sla_due_at) < new Date() && deptEmployeeIds.has(a.assigned_to)
      ).length
    }

    return {
      workloadCount,
      notificationsCount: work.myNotificationsCount,
      approvalsCount,
      overdueCount,
      dashboardType,
      departmentName,
      primaryRoleName,
      dashboardWidgets: widgets
    }
  }

  /**
   * Compiles the live Operational Health dashboard metrics.
   * Restricted to organization-wide dashboard access context (CEO/Ops Manager).
   */
  static async compileOperationalHealth(performerId: string): Promise<OperationalHealthStats> {
    const hasOrgAccess = await AccessControlService.evaluatePermission(performerId, 'dashboard.organization')
    if (!hasOrgAccess.hasAccess) {
      throw new Error('Governance Error: You do not have permission to view the Operational Health dashboard.')
    }

    const todayStr = new Date().toISOString().split('T')[0]

    // 1. Logged-in / Active workforce (Checked in today)
    const attendanceToday = await prisma.attendance.findMany({
      where: {
        work_date: todayStr,
        corrected_by: null
      },
      select: {
        employee_id: true,
        attendance_status: true
      }
    })

    const checkedInEmployees = attendanceToday?.filter(
      (a: any) => ['Checked In', 'Working', 'On Break'].includes(a.attendance_status)
    ) || []
    
    const loggedInEmployees = checkedInEmployees.length
    const activeWorkforce = checkedInEmployees.filter((a: any) => a.attendance_status === 'Working').length

    // 2. Idle employees (Checked in but have 0 active tasks)
    const allAssignments = await OperationalAssignmentRepository.listAllAssignments()
    const activeAssignees = new Set(
      allAssignments.filter((a: any) => ['Assigned', 'Accepted', 'Escalated'].includes(a.status)).map((a: any) => a.assigned_to)
    )
    const idleEmployeesCount = checkedInEmployees.filter((a: any) => !activeAssignees.has(a.employee_id)).length

    // 3. Overdue work
    const overdueWork = allAssignments.filter(
      (a: any) => ['Assigned', 'Accepted'].includes(a.status) && a.sla_due_at && new Date(a.sla_due_at) < new Date()
    ).length

    // 4. Today's Revenue (payments settled today)
    const paymentsToday = await prisma.payment.findMany({
      where: {
        payment_date: todayStr,
        payment_status: 'Completed'
      },
      select: { amount_paid: true }
    })

    const todayRevenue = paymentsToday?.reduce((sum: number, p: any) => sum + Number(p.amount_paid), 0) || 0

    // 5. Today's Admissions
    const admissionsToday = await prisma.admission.findMany({
      where: { admission_date: todayStr },
      select: { admission_id: true }
    })

    const todayAdmissions = admissionsToday?.length || 0

    // 6. Today's Demos
    const demosToday = await prisma.demo.findMany({
      where: { demo_date: todayStr },
      select: { demo_id: true }
    })

    const todayDemos = demosToday?.length || 0

    // 7. Pending Approvals
    const approvals = await prisma.operational_approval.findMany({
      where: { status: 'Submitted' },
      select: { approval_id: true }
    })
    
    const pendingApprovals = approvals?.length || 0

    // 8. Critical Alerts (Critical priority active tasks/assignments)
    const criticalAlerts = allAssignments.filter(
      (a: any) => ['Assigned', 'Accepted', 'Escalated'].includes(a.status) && a.priority === 'Critical'
    ).length

    // Mapped keys for the dashboard UI
    const activeEmployeesCount = loggedInEmployees
    const pendingApprovalsCount = pendingApprovals
    const overdueTasksCount = overdueWork
    const slaBreachesCount = overdueWork

    // 9. Query pending checkout reviews — join employee name to avoid UUID exposure
    const pendingCheckoutRaw = await prisma.attendance.findMany({
      where: {
        check_out_at: { not: null },
        corrected_by: null
      },
      select: {
        attendance_id: true,
        employee_id: true,
        check_in_at: true,
        check_out_at: true,
        remarks: true
      }
    })

    // Fetch employee name map
    const employeeList = await prisma.employee.findMany({
      select: {
        employee_id: true,
        first_name: true,
        last_name: true,
        employee_no: true
      }
    })
    const employeeNameMap = new Map<string, string>()
    const employeeNoMap = new Map<string, string>()
    ;(employeeList || []).forEach((e: any) => {
      employeeNameMap.set(e.employee_id, `${e.first_name} ${e.last_name}`)
      employeeNoMap.set(e.employee_id, e.employee_no || '—')
    })

    const pendingCheckoutApprovals = (pendingCheckoutRaw || []).map((c: any) => ({
      attendance_id: c.attendance_id,
      employee_id: c.employee_id,
      employee_name: employeeNameMap.get(c.employee_id) || 'Unknown Employee',
      employee_no: employeeNoMap.get(c.employee_id) || '—',
      check_in_time: c.check_in_at ? new Date(c.check_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—',
      check_out_time: c.check_out_at ? new Date(c.check_out_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—',
      summary_log: c.remarks
    }))

    // 10. Compile departmentHealth status breakdowns
    const allDepartments = await prisma.department.findMany()
    const activeDeptAssignments = await EmploymentAssignmentRepository.getActiveAssignments()
    
    const departmentHealth = []
    if (allDepartments) {
      for (const dept of allDepartments) {
        const deptEmployeeIds = new Set(
          activeDeptAssignments
            .filter((a: any) => a.department_id === dept.department_id && a.is_active)
            .map((a: any) => a.employee_id)
        )
        const openTasksCount = allAssignments.filter(
          (a: any) => ['Assigned', 'Accepted', 'Escalated'].includes(a.status) && deptEmployeeIds.has(a.assigned_to)
        ).length

        const deptSlaBreaches = allAssignments.filter(
          (a: any) => ['Assigned', 'Accepted'].includes(a.status) && a.sla_due_at && new Date(a.sla_due_at) < new Date() && deptEmployeeIds.has(a.assigned_to)
        ).length

        departmentHealth.push({
          departmentId: dept.department_id,
          departmentName: dept.name,
          healthStatus: deptSlaBreaches > 0 ? 'Warning' : 'Optimal',
          openTasksCount,
          slaBreachesCount: deptSlaBreaches
        })
      }
    }

    return {
      loggedInEmployees,
      activeWorkforce,
      idleEmployees: idleEmployeesCount,
      overdueWork,
      todayRevenue,
      todayAdmissions,
      todayDemos,
      pendingApprovals,
      criticalAlerts,

      // UI expected properties
      activeEmployeesCount,
      pendingApprovalsCount,
      overdueTasksCount,
      slaBreachesCount,
      pendingCheckoutApprovals,
      departmentHealth
    }
  }
}

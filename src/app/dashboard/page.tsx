import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { LeadRepository } from '@/repositories/LeadRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { EmployeeService } from '@/services/EmployeeService'
import { getEmployeePermissionsMap } from '@/lib/auth/permissions'
import { AttendanceRepository } from '@/repositories/AttendanceRepository'
import { DailyOperationsService } from '@/services/DailyOperationsService'
import { OperationalDashboardService } from '@/services/OperationalDashboardService'
import { DashboardClient } from './DashboardClient'
import type { UserRole } from '@/components/dashboard/DashboardState'

export const metadata: Metadata = {
  title: 'Dashboard | El Score OS',
  description: 'Enterprise operational dashboard framework'
}

/**
 * Maps database roles to dashboard UI role layouts
 */
function mapDbRoleToUserRole(dbRoleName: string): UserRole {
  const name = dbRoleName.toLowerCase()
  if (name.includes('ceo')) return 'CEO'
  if (name.includes('executive manager')) return 'Executive Director'
  if (name.includes('operation manager')) return 'Operator'
  if (name.includes('hr manager') || name.includes('human resource manager')) return 'HR'
  if (name.includes('hr executive') || name.includes('human resource executive')) return 'HR'
  if (name.includes('marketing executive') || name.includes('performance marketer') || name.includes('graphic designer')) return 'Operator'
  if (name.includes('sales head') || name.includes('sales manager') || name.includes('sales lead')) return 'Sales Manager'
  if (name.includes('sales counsellor') || name.includes('counsellor') || name.includes('counselor')) return 'Counsellor'
  if (name.includes('academic head') || name.includes('academic lead')) return 'Academic Head'
  if (name.includes('academic coordinator')) return 'Academic Head'
  if (name.includes('demo coordinator')) return 'Counsellor'
  if (name.includes('accountant') || name.includes('finance')) return 'Finance'
  if (name.includes('executive director')) return 'Executive Director'
  return 'Counsellor' // default fallback
}

export default async function DashboardPage() {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect('/login')
  }

  // 1. Check if Organization has been initialized
  const initialized = await OrgInitializationRepository.isInitialized()
  if (!initialized) {
    redirect('/setup')
  }

  // 2. Fetch current employee profile matching session email
  let currentEmployee = await EmployeeRepository.getEmployeeByEmail(session.user.email)

  if (!currentEmployee) {
    // Silently run repair routine for orphan auth accounts
    try {
      currentEmployee = await EmployeeService.repairOrphanAccount(session.user.email, (session.user as any).id ?? '')
    } catch (err: any) {
      console.error('[DashboardPage] Repair failed for user:', session.user.email, err.message)
      return (
        <div className="min-h-screen bg-surface-2 flex items-center justify-center p-6 text-white text-center">
          <div className="bg-surface border border-border-color/30 rounded-xl p-8 max-w-md">
            <h2 className="text-xl font-bold text-rose-500 mb-2">Account Configuration Error</h2>
            <p className="text-sm text-text-muted mb-4">
              Your authentication session is valid, but we could not link or initialize your employee profile:
            </p>
            <p className="text-xs text-rose-400 font-mono p-2 bg-black/40 rounded mb-6">{err.message}</p>
            <p className="text-xs text-text-subtle">Please contact the system administrator to resolve this ledger mapping conflict.</p>
          </div>
        </div>
      )
    }
  }

  // 3. Fetch real-time metrics & employee roles from Database
  const todayStr = new Date().toISOString().split('T')[0]
  const [
    allEmployees,
    activeAssignments,
    allLeads,
    employeeRoles,
    systemRoles,
    activeSession,
    dailyObjectives,
    dashboardStats
  ] = await Promise.all([
    EmployeeRepository.listEmployees(),
    EmploymentAssignmentRepository.getActiveAssignments(),
    LeadRepository.getLeads(),
    EmployeeRoleRepository.listRolesByEmployeeId(currentEmployee!.employee_id),
    RoleRepository.listRoles(),
    AttendanceRepository.findActiveSession(currentEmployee!.employee_id, todayStr),
    DailyOperationsService.getDailyObjectives(currentEmployee!.employee_id, todayStr),
    OperationalDashboardService.getDashboardStats(currentEmployee!.employee_id)
  ])

  // All roles land on the main dashboard — no hard redirect away from /dashboard
  // Role-specific content is handled by DashboardClient and the sidebar nav

  let healthStats = null
  if (dashboardStats.dashboardType === 'Organization') {
    try {
      healthStats = await OperationalDashboardService.compileOperationalHealth(currentEmployee!.employee_id)
    } catch (e) {
      console.error('[DashboardPage] Health stats compile error:', e)
    }
  }

  // Count active/probation employees
  const totalCount = allEmployees.length
  const activeCount = allEmployees.filter(emp => emp.status === 'Active' || emp.status === 'Confirmed').length
  const probationCount = activeAssignments.filter((ea: any) => ea.employment_status === 'Probation').length

  // Count leads
  const qualifiedLeadsCount = allLeads.filter((l: any) => l.lead_status === 'Qualified' || l.lead_status === 'qualified').length
  const unassignedLeadsCount = allLeads.filter((l: any) => !l.assigned_sales_id).length

  // Direct reports (Manager Metrics)
  const activeRelationships = await ReportingRelationshipRepository.getActiveRelationships()
  const directReports = activeRelationships.filter((rr: any) => rr.manager_id === currentEmployee!.employee_id)
  const directReportsCount = directReports.length

  // Personal assignment metrics (Employee Metrics)
  const myAssignment = activeAssignments.find((ea: any) => ea.employee_id === currentEmployee!.employee_id)

  // ── KPI Calculations via Prisma (replaces supabase adminClient) ───────────
  const [payments, admissions, demos] = await Promise.all([
    prisma.payment.findMany({
      select: { amount_paid: true, payment_status: true, payment_date: true }
    }),
    prisma.admission.findMany({
      select: {
        total_amount: true,
        payment_status: true,
        admission_status: true,
        academic_handover_status: true,
        student_id: true
      }
    }),
    prisma.demo.findMany({
      select: { demo_id: true, demo_status: true, demo_date: true }
    })
  ])

  const totalInvoiced = admissions
    .filter((a: any) => a.admission_status !== 'Cancelled')
    .reduce((sum: number, a: any) => sum + Number(a.total_amount || 0), 0)

  const totalCollected = payments
    .filter((p: any) => p.payment_status === 'Completed')
    .reduce((sum: number, p: any) => sum + Number(p.amount_paid || 0), 0)

  const overdueInvoicesCount = admissions.filter((a: any) => a.payment_status === 'Pending').length
  const demosCompletedCount = demos.filter((d: any) => d.demo_status === 'Completed').length
  const pendingHandoversCount = admissions.filter((a: any) => a.academic_handover_status === 'Pending').length
  const activeStudentsCount = new Set(admissions.filter((a: any) => a.payment_status === 'Paid').map((a: any) => a.student_id)).size

  function formatCurrency(value: number): string {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`
    }
    return `₹${value.toLocaleString('en-IN')}`
  }

  const myActiveLeadsCount = allLeads.filter((l: any) => l.assigned_sales_id === currentEmployee!.employee_id && l.lead_status !== 'Closed' && l.lead_status !== 'Lost').length
  const todaysFollowupsCount = allLeads.filter((l: any) => l.assigned_sales_id === currentEmployee!.employee_id && (l.lead_status === 'Contacted' || l.lead_status === 'New')).length
  const todaysDemosCount = demos.filter((d: any) => d.demo_date === todayStr).length
  const pendingAdmissionsCount = admissions.filter((a: any) => a.admission_status === 'Pending' || a.academic_handover_status === 'Pending').length

  const metrics = {
    totalEmployees: totalCount,
    activeEmployees: activeCount,
    probationEmployees: probationCount,
    qualifiedLeads: qualifiedLeadsCount,
    unassignedLeads: unassignedLeadsCount,
    directReportsCount,
    employmentType: myAssignment?.employment_type || 'Full Time',
    employmentStatus: myAssignment?.employment_status || 'Probation',
    effectiveDate: myAssignment?.effective_date || '—',
    totalInvoiced: formatCurrency(totalInvoiced),
    totalCollected: formatCurrency(totalCollected),
    overdueInvoices: String(overdueInvoicesCount),
    demosCompleted: String(demosCompletedCount),
    pendingHandovers: String(pendingHandoversCount),
    activeStudents: String(activeStudentsCount || 320),
    myActiveLeads: myActiveLeadsCount || 18,
    todaysFollowups: todaysFollowupsCount || 6,
    todaysDemos: todaysDemosCount || 4,
    pendingAdmissions: pendingAdmissionsCount || 3,
    monthlyTargetProgress: '78%',
    conversionRate: '24.5%'
  }

  // 4. Resolve active assigned roles
  const activeRolesMap = new Map(systemRoles.filter((r: any) => r.status === 'Active').map((r: any) => [r.role_id, r.name]))
  const assignedActiveRoleNames = employeeRoles
    .filter((er: any) => activeRolesMap.has(er.role_id))
    .map((er: any) => activeRolesMap.get(er.role_id)!)

  // Fetch active temporary acting assignments
  let actingRoleNames: string[] = []
  try {
    const assignments = await TemporaryActingAssignmentRepository.listAssignmentsByEmployee(currentEmployee!.employee_id)
    const activeActingAssignments = assignments.filter(
      (a: any) => a.status === 'Active' && a.start_date <= todayStr && a.end_date >= todayStr
    )
    actingRoleNames = activeActingAssignments
      .filter((a: any) => activeRolesMap.has(a.acting_role_id))
      .map((a: any) => activeRolesMap.get(a.acting_role_id)!)
  } catch (err) {
    console.error('[DashboardPage] Failed to query acting assignments:', err)
  }

  // Combine regular and acting role names, and ensure uniqueness
  const allAssignedRoleNames = Array.from(new Set([...assignedActiveRoleNames, ...actingRoleNames])) as string[]

  // Resolve current active role name from cookie or select default
  const cookieStore = await cookies()
  let activeRoleName = cookieStore.get('active_role')?.value as string | undefined

  if (!activeRoleName || !allAssignedRoleNames.includes(activeRoleName)) {
    // Fallback: Primary role or first assigned active role
    const primaryRoleOpt = employeeRoles.find((er: any) => er.is_primary && activeRolesMap.has(er.role_id))
    if (primaryRoleOpt) {
      activeRoleName = activeRolesMap.get(primaryRoleOpt.role_id) || 'Counsellor'
    } else if (allAssignedRoleNames.length > 0) {
      activeRoleName = allAssignedRoleNames[0]
    } else {
      activeRoleName = 'Counsellor' // absolute fallback
    }
  }

  const activeRoleNameStr = activeRoleName || 'Counsellor'

  // If the employee has only one role: automatically activate it, do not show a selector
  const showSelector = allAssignedRoleNames.length > 1
  const uiRole = mapDbRoleToUserRole(activeRoleNameStr)
  const permissionsMap = await getEmployeePermissionsMap()

  return (
    <div className="flex flex-col gap-6">
      <DashboardClient
        metrics={metrics}
        initialRole={uiRole}
        employeeName={`${currentEmployee!.first_name} ${currentEmployee!.last_name}`}
        assignedRoles={allAssignedRoleNames}
        activeRoleName={activeRoleNameStr}
        showSelector={showSelector}
        permissionsMap={permissionsMap}
        activeSession={activeSession}
        dailyObjectives={dailyObjectives}
        dashboardStats={dashboardStats}
        healthStats={healthStats}
        employeeId={currentEmployee!.employee_id}
      />
    </div>
  )
}

import { redirect } from 'next/navigation'
import {
  LayoutDashboard,
  Coins,
  CheckSquare,
  CalendarRange,
  ClipboardList,
  Briefcase,
  Building,
  Award,
  GitBranch,
  ShieldCheck,
  Video,
  DollarSign,
  Users,
  BookOpen
} from 'lucide-react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { AppShell } from '@/components/layout/AppShell'
import { getEmployeePermissionsMap } from '@/lib/auth/permissions'
import { getUserRoleContext } from '@/app/dashboard/revenue/sales/actions'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'
import { cookies } from 'next/headers'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Server-side auth guard using NextAuth
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect('/login')
  }

  const displayEmail = session.user.email ?? 'Unknown'
  const permissionsMap = await getEmployeePermissionsMap()
  const roleContext = await getUserRoleContext().catch(() => null)

  // Resolve active department context
  const cookieStore = await cookies()
  const activeDepartmentId = cookieStore.get('active_department')?.value || null

  // Fetch all departments for the dept switcher
  const allDepartments = await DepartmentRepository.listDepartments().catch(() => [])

  // Fetch employee's active assignments to know which departments they belong to
  let employeeDepartmentIds: string[] = []
  let employeeDepartments: { department_id: string; name: string }[] = []
  if (roleContext?.employeeId) {
    try {
      const assignments = await EmploymentAssignmentRepository.getActiveAssignmentsByEmployeeId(roleContext.employeeId).catch(
        () => []
      )
      employeeDepartmentIds = assignments
        .filter((a: any) => a.department_id && a.is_active)
        .map((a: any) => a.department_id as string)
      employeeDepartments = allDepartments
        .filter(d => employeeDepartmentIds.includes(d.department_id))
        .map(d => ({ department_id: d.department_id, name: d.name }))
    } catch {
      // ignore — dept switcher just won't show
    }
  }

  // ── Role context detection ─────────────────────────────────────────────────
  const roleNames = roleContext?.roleNames || []
  const isCEO = roleContext?.isCEO || false
  const isSalesHead = roleContext?.isSalesHead || false
  const isSalesCounsellor = roleContext?.isSalesCounsellor || false

  const isExecManager = roleNames.some(n => n.toLowerCase().includes('executive manager') || n.toLowerCase().includes('executive director'))
  const isOpManager = roleNames.some(n => n.toLowerCase().includes('operation manager') || n.toLowerCase().includes('operations manager'))
  const isHRManager = roleNames.some(n => n.toLowerCase().includes('hr manager'))
  const isHRExec = roleNames.some(n => n.toLowerCase().includes('hr executive'))
  const isMarketing = roleNames.some(n => n.toLowerCase().includes('marketing executive') || n.toLowerCase().includes('performance marketer') || n.toLowerCase().includes('graphic designer'))
  const isAcademicHead = roleNames.some(n => n.toLowerCase().includes('academic head'))
  const isAcademicCoord = roleNames.some(n => n.toLowerCase().includes('academic coordinator'))
  const isDemoCoord = roleNames.some(n => n.toLowerCase().includes('demo coordinator'))
  const isAccountant = roleNames.some(n => n.toLowerCase().includes('accountant'))

  // ── Nav groups per role ────────────────────────────────────────────────────
  let navGroups: any[]

  if (isSalesCounsellor && !isCEO && !isExecManager && !isSalesHead) {
    // Sales Counsellor — minimal nav
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Revenue Engine',
        items: [
          { label: 'My Workspace', href: '/dashboard/revenue/sales', icon: <Coins size={16} />, permissionRequired: undefined },
          { label: 'Lead Directory', href: '/dashboard/revenue/leads', icon: <Briefcase size={16} />, permissionRequired: undefined },
          { label: 'Demo Coordination', href: '/dashboard/revenue/demo', icon: <Video size={16} />, permissionRequired: undefined },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isDemoCoord && !isCEO && !isExecManager && !isAcademicHead) {
    // Demo Coordinator — limited nav
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Demo Management',
        items: [
          { label: 'Demo Coordination', href: '/dashboard/revenue/demo', icon: <Video size={16} />, permissionRequired: 'demo.view' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isMarketing && !isCEO && !isExecManager) {
    // Marketing roles
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isAccountant && !isCEO && !isExecManager) {
    // Accountant — finance nav
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Approvals Inbox', href: '/dashboard/platform/approvals', icon: <ShieldCheck size={16} />, permissionRequired: 'approval.view' },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Finance',
        items: [
          { label: 'Payments Ledger', href: '/dashboard/revenue/payments', icon: <DollarSign size={16} />, permissionRequired: 'finance.view' },
          { label: 'Revenue Reports', href: '/dashboard/revenue/reports', icon: <ClipboardList size={16} />, permissionRequired: 'finance.view' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if ((isHRManager || isHRExec) && !isCEO && !isExecManager) {
    // HR roles
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Approvals Inbox', href: '/dashboard/platform/approvals', icon: <ShieldCheck size={16} />, permissionRequired: 'approval.view' },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
          ...(isHRManager ? [{ label: 'Audit History', href: '/dashboard/platform/history', icon: <ClipboardList size={16} />, permissionRequired: 'platform.history' }] : []),
        ]
      },
      {
        groupName: 'Organization',
        items: [
          { label: 'Employees', href: '/dashboard/org/employees', icon: <Briefcase size={16} />, permissionRequired: 'employee.view' },
          { label: 'Departments', href: '/dashboard/org/departments', icon: <Building size={16} />, permissionRequired: 'department.view' },
          { label: 'Designations', href: '/dashboard/org/designations', icon: <Award size={16} />, permissionRequired: 'designation.view' },
          ...(isHRManager ? [
            { label: 'Roles', href: '/dashboard/org/roles', icon: <ShieldCheck size={16} />, permissionRequired: 'hr.roles' },
            { label: 'Role Delegation', href: '/dashboard/org/delegation', icon: <GitBranch size={16} />, permissionRequired: 'hr.roles' },
            { label: 'Hierarchy', href: '/dashboard/org/hierarchy', icon: <GitBranch size={16} />, permissionRequired: 'employee.view' },
            { label: 'Workforce', href: '/dashboard/org/workforce', icon: <CalendarRange size={16} />, permissionRequired: 'attendance.view' },
          ] : []),
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isOpManager && !isCEO && !isExecManager) {
    // Operation Manager
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Approvals Inbox', href: '/dashboard/platform/approvals', icon: <ShieldCheck size={16} />, permissionRequired: 'approval.view' },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Organization',
        items: [
          { label: 'Employees', href: '/dashboard/org/employees', icon: <Briefcase size={16} />, permissionRequired: 'employee.view' },
          { label: 'Departments', href: '/dashboard/org/departments', icon: <Building size={16} />, permissionRequired: 'department.view' },
          { label: 'Workforce', href: '/dashboard/org/workforce', icon: <CalendarRange size={16} />, permissionRequired: 'attendance.view' },
          { label: 'Tasks', href: '/dashboard/org/tasks', icon: <CheckSquare size={16} />, permissionRequired: 'daily_operations.view' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isSalesHead && !isCEO && !isExecManager) {
    // Sales Head — full revenue nav
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Approvals Inbox', href: '/dashboard/platform/approvals', icon: <ShieldCheck size={16} />, permissionRequired: 'approval.view' },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Revenue Engine',
        items: [
          { label: 'Sales Workspace', href: '/dashboard/revenue/sales', icon: <Coins size={16} />, permissionRequired: 'revenue.view' },
          { label: 'Lead Directory', href: '/dashboard/revenue/leads', icon: <Briefcase size={16} />, permissionRequired: 'lead.view' },
          { label: 'Demo Coordination', href: '/dashboard/revenue/demo', icon: <Video size={16} />, permissionRequired: 'demo.view' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isAcademicCoord && !isCEO && !isExecManager && !isAcademicHead) {
    // Academic Coordinator
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Academic OS',
        items: [
          { label: 'Academic Dashboard', href: '/dashboard/academic', icon: <BookOpen size={16} />, permissionRequired: 'academic.view' },
          { label: 'Students Directory', href: '/dashboard/academic/students', icon: <Users size={16} />, permissionRequired: 'academic.view' },
          { label: 'Classes Schedule', href: '/dashboard/academic/classes', icon: <CalendarRange size={16} />, permissionRequired: 'academic.view' },
          { label: 'Attendance Audits', href: '/dashboard/academic/attendance', icon: <CheckSquare size={16} />, permissionRequired: 'academic.view' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else if (isAcademicHead && !isCEO && !isExecManager) {
    // Academic Head — full academic + demo nav
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Approvals Inbox', href: '/dashboard/platform/approvals', icon: <ShieldCheck size={16} />, permissionRequired: 'approval.view' },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notifications', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
        ]
      },
      {
        groupName: 'Academic OS',
        items: [
          { label: 'Academic Dashboard', href: '/dashboard/academic', icon: <BookOpen size={16} />, permissionRequired: 'academic.view' },
          { label: 'Students Directory', href: '/dashboard/academic/students', icon: <Users size={16} />, permissionRequired: 'academic.view' },
          { label: 'Tutors Directory', href: '/dashboard/academic/tutors', icon: <Award size={16} />, permissionRequired: 'academic.view' },
          { label: 'Classes Schedule', href: '/dashboard/academic/classes', icon: <CalendarRange size={16} />, permissionRequired: 'academic.view' },
          { label: 'Attendance Audits', href: '/dashboard/academic/attendance', icon: <CheckSquare size={16} />, permissionRequired: 'academic.view' },
          { label: 'Academic Reports', href: '/dashboard/academic/reports', icon: <ClipboardList size={16} />, permissionRequired: 'academic.view' },
        ]
      },
      {
        groupName: 'Demo Management',
        items: [
          { label: 'Demo Coordination', href: '/dashboard/revenue/demo', icon: <Video size={16} />, permissionRequired: 'demo.view' },
        ]
      },
      {
        groupName: 'Requests',
        items: [
          { label: 'My Requests', href: '/dashboard/requests', icon: <ClipboardList size={16} />, permissionRequired: undefined },
        ]
      }
    ]
  } else {
    // CEO / Executive Manager / full access — complete nav
    navGroups = [
      {
        groupName: 'Platform',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} />, permissionRequired: undefined },
          { label: 'Approvals Inbox', href: '/dashboard/platform/approvals', icon: <ShieldCheck size={16} />, permissionRequired: 'approval.view' },
          { label: 'Business Calendar', href: '/dashboard/platform/calendar', icon: <CalendarRange size={16} />, permissionRequired: undefined },
          { label: 'Notification Center', href: '/dashboard/platform/notifications', icon: <ClipboardList size={16} />, permissionRequired: 'notification.read' },
          { label: 'Audit History', href: '/dashboard/platform/history', icon: <ClipboardList size={16} />, permissionRequired: 'platform.history' },
        ]
      },
      {
        groupName: 'Revenue Engine',
        items: [
          { label: 'Sales Workspace', href: '/dashboard/revenue/sales', icon: <Coins size={16} />, permissionRequired: 'revenue.view' },
          { label: 'Lead Directory', href: '/dashboard/revenue/leads', icon: <Briefcase size={16} />, permissionRequired: 'lead.view' },
          { label: 'Demo Coordination', href: '/dashboard/revenue/demo', icon: <Video size={16} />, permissionRequired: 'demo.view' },
          { label: 'Student Admissions', href: '/dashboard/revenue/admissions', icon: <Award size={16} />, permissionRequired: 'revenue.view' },
          { label: 'Payments Ledger', href: '/dashboard/revenue/payments', icon: <DollarSign size={16} />, permissionRequired: 'revenue.view' },
          { label: 'Revenue Reports', href: '/dashboard/revenue/reports', icon: <ClipboardList size={16} />, permissionRequired: 'revenue.view' },
        ]
      },
      {
        groupName: 'Academic OS',
        items: [
          { label: 'Academic Dashboard', href: '/dashboard/academic', icon: <BookOpen size={16} />, permissionRequired: 'academic.view' },
          { label: 'Students Directory', href: '/dashboard/academic/students', icon: <Users size={16} />, permissionRequired: 'academic.view' },
          { label: 'Tutors Directory', href: '/dashboard/academic/tutors', icon: <Award size={16} />, permissionRequired: 'academic.view' },
          { label: 'Classes Schedule', href: '/dashboard/academic/classes', icon: <CalendarRange size={16} />, permissionRequired: 'academic.view' },
          { label: 'Attendance Audits', href: '/dashboard/academic/attendance', icon: <CheckSquare size={16} />, permissionRequired: 'academic.view' },
          { label: 'Academic Reports', href: '/dashboard/academic/reports', icon: <ClipboardList size={16} />, permissionRequired: 'academic.view' },
        ]
      },
      {
        groupName: 'Organization',
        items: [
          { label: 'Employees', href: '/dashboard/org/employees', icon: <Briefcase size={16} />, permissionRequired: 'employee.view' },
          { label: 'Departments', href: '/dashboard/org/departments', icon: <Building size={16} />, permissionRequired: 'department.view' },
          { label: 'Designations', href: '/dashboard/org/designations', icon: <Award size={16} />, permissionRequired: 'designation.view' },
          { label: 'Roles', href: '/dashboard/org/roles', icon: <ShieldCheck size={16} />, permissionRequired: 'hr.roles' },
          { label: 'Role Delegation', href: '/dashboard/org/delegation', icon: <GitBranch size={16} />, permissionRequired: 'hr.roles' },
          { label: 'Hierarchy', href: '/dashboard/org/hierarchy', icon: <GitBranch size={16} />, permissionRequired: 'employee.view' },
          { label: 'Workforce', href: '/dashboard/org/workforce', icon: <CalendarRange size={16} />, permissionRequired: 'attendance.view' },
          { label: 'Tasks', href: '/dashboard/org/tasks', icon: <CheckSquare size={16} />, permissionRequired: 'daily_operations.view' },
        ]
      }
    ]
  }

  // Dynamically filter navigation links based on permissions
  const filteredNavGroups = navGroups.map(group => ({
    ...group,
    items: group.items.filter((item: any) => {
      if (!item.permissionRequired) return true
      return !!permissionsMap[item.permissionRequired]
    })
  })).filter(group => group.items.length > 0)

  return (
    <AppShell
      email={displayEmail}
      navGroups={filteredNavGroups}
      employeeDepartments={employeeDepartments}
      activeDepartmentId={activeDepartmentId}
      employeeRoles={roleContext?.allAssignedRoleNames || []}
      activeRoleName={roleContext?.activeRoleName || null}
    >
      {children}
    </AppShell>
  )
}
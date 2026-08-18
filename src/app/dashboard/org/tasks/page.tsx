import { redirect } from 'next/navigation'
import { verifyAuth } from '@/lib/supabase/server'
import { verifyPermission, getEmployeePermissionsMap, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { TaskRepository } from '@/repositories/TaskRepository'
import { TaskTypeRepository } from '@/repositories/TaskTypeRepository'
import { TemporaryActingAssignmentRepository } from '@/repositories/TemporaryActingAssignmentRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { AttendanceRepository } from '@/repositories/AttendanceRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { TaskListClient } from './TaskListClient'

export default async function TasksPage() {
  // 1. Verify Authentication & Gated Permission
  let user: any
  let employeeId: string
  let permissionsMap: Record<string, boolean> = {}
  let viewScope: 'Own' | 'Team' | 'Department' | 'Organization' = 'Own'

  try {
    user = await verifyAuth()
    viewScope = await verifyPermission('daily_operations.view')
    employeeId = await getCurrentEmployeeId()
    permissionsMap = await getEmployeePermissionsMap()
  } catch (err) {
    redirect('/login')
  }

  // 2. Fetch Data from Repositories (Rule 25 compliant, separate queries)
  const todayStr = new Date().toISOString().split('T')[0]
  
  const tasks = await TaskRepository.listAllTasks()
  const taskTypes = await TaskTypeRepository.listAllTaskTypes()
  const actingAssignments = await TemporaryActingAssignmentRepository.listAllAssignments()
  const employees = await EmployeeRepository.listEmployees()
  const departments = await DepartmentRepository.listDepartments()
  const roles = await RoleRepository.listRoles()
  const activeAttendance = await AttendanceRepository.findActiveSession(employeeId, todayStr)

  // 3. Enforce dynamic permission scope filters
  const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(employeeId)
  const employeeDepartmentId = activeAssignment?.department_id || null

  const allRelations = await ReportingRelationshipRepository.getActiveRelationships()
  const myTeamEmployeeIds = allRelations
    .filter(r => r.manager_id === employeeId)
    .map(r => r.employee_id)

  let visibleTasks = tasks
  let visibleTaskTypes = taskTypes

  if (viewScope === 'Department') {
    visibleTasks = tasks.filter(t => t.department_id === employeeDepartmentId)
    visibleTaskTypes = taskTypes.filter(t => t.department_id === employeeDepartmentId)
  } else if (viewScope === 'Team') {
    visibleTasks = tasks.filter(t => t.assigned_to === employeeId || myTeamEmployeeIds.includes(t.assigned_to))
  } else if (viewScope === 'Own') {
    visibleTasks = tasks.filter(t => t.assigned_to === employeeId || t.assigned_by === employeeId)
    visibleTaskTypes = taskTypes.filter(t => t.department_id === employeeDepartmentId)
  }

  return (
    <TaskListClient
      tasks={visibleTasks}
      taskTypes={visibleTaskTypes}
      actingAssignments={actingAssignments}
      employees={employees}
      departments={departments}
      roles={roles}
      activeAttendance={activeAttendance}
      employeeId={employeeId}
      permissionsMap={permissionsMap}
    />
  )
}

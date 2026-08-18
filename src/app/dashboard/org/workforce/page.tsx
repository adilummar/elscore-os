import * as React from 'react'
import { redirect } from 'next/navigation'
import { verifyPermission, getEmployeePermissionsMap, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { WorkingScheduleRepository } from '@/repositories/WorkingScheduleRepository'
import { AttendancePolicyRepository } from '@/repositories/AttendancePolicyRepository'
import { AttendanceRepository } from '@/repositories/AttendanceRepository'
import { AvailabilityRepository } from '@/repositories/AvailabilityRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { WorkforceListClient } from './WorkforceListClient'

export const metadata = {
  title: 'Workforce OS | Organization OS',
}

export default async function WorkforcePage() {
  let employeeId: string
  try {
    await verifyPermission('attendance.view')
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // Today's date string (YYYY-MM-DD)
  const todayStr = new Date().toISOString().split('T')[0]

  // Query database in parallel for registry information
  const [
    schedules,
    policies,
    activeAttendance,
    personalHistory,
    availability,
    employees,
    departments,
    allAssignments,
  ] = await Promise.all([
    WorkingScheduleRepository.findAll(),
    AttendancePolicyRepository.findAll(),
    AttendanceRepository.findAllActiveByDate(todayStr),
    AttendanceRepository.findHistoryByEmployee(employeeId, { limit: 50 }),
    AvailabilityRepository.findByEmployee(employeeId),
    EmployeeRepository.listEmployees(),
    DepartmentRepository.listDepartments(),
    EmploymentAssignmentRepository.getActiveAssignments(),
  ])

  // Map employee name/dept details for attendance row decoration
  const employeeMap = new Map(employees.map(e => [e.employee_id, e]))
  const departmentMap = new Map(departments.map(d => [d.department_id, d]))
  const assignmentMap = new Map(allAssignments.map(a => [a.employee_id, a]))

  const permissionsMap = await getEmployeePermissionsMap()

  return (
    <WorkforceListClient
      schedules={schedules}
      policies={policies}
      activeAttendance={activeAttendance}
      personalHistory={personalHistory}
      availability={availability}
      employees={employees}
      departments={departments}
      employeeMap={Array.from(employeeMap.entries()).map(([k, v]) => ({
        employee_id: k,
        first_name: v.first_name,
        last_name: v.last_name,
        email: v.email,
        phone_number: v.phone_number,
        status: v.status,
        department_id: assignmentMap.get(k)?.department_id || null,
        designation_id: assignmentMap.get(k)?.designation_id || null,
      }))}
      departmentMap={departments}
      employeeId={employeeId}
      permissionsMap={permissionsMap}
    />
  )
}

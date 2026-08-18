import * as React from 'react'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { DepartmentListClient } from './DepartmentListClient'

export const metadata = {
  title: 'Departments | Organization OS',
}

import { verifyPermission, getEmployeePermissionsMap } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export type DepartmentWithCount = {
  department_id: string
  name: string
  status: string
  created_at: Date
  created_by: string | null
  updated_at: Date
  updated_by: string | null
  employeeCount: number
}

export default async function DepartmentsPage() {
  try {
    await verifyPermission('department.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // Query DB tables in parallel
  const [departments, activeAssignments] = await Promise.all([
    DepartmentRepository.listDepartments(),
    EmploymentAssignmentRepository.getActiveAssignments()
  ])

  // Count active employees per department
  const employeeCountMap = new Map<string, number>()
  activeAssignments.forEach(assignment => {
    if (assignment.department_id) {
      employeeCountMap.set(
        assignment.department_id,
        (employeeCountMap.get(assignment.department_id) || 0) + 1
      )
    }
  })

  const departmentsWithCounts: DepartmentWithCount[] = departments.map(dept => ({
    ...dept,
    employeeCount: employeeCountMap.get(dept.department_id) || 0
  }))

  const permissionsMap = await getEmployeePermissionsMap()

  return (
    <DepartmentListClient
      departments={departmentsWithCounts}
      permissionsMap={permissionsMap}
    />
  )
}

import * as React from 'react'
import { DesignationRepository } from '@/repositories/DesignationRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { DesignationListClient } from './DesignationListClient'

export const metadata = {
  title: 'Designations | Organization OS',
}

import { verifyPermission, getEmployeePermissionsMap } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export type DesignationWithCount = {
  designation_id: string
  name: string
  status: string
  created_at: Date
  created_by: string | null
  updated_at: Date
  updated_by: string | null
  employeeCount: number
}

export default async function DesignationsPage() {
  try {
    await verifyPermission('designation.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // Query DB tables in parallel
  const [designations, activeAssignments] = await Promise.all([
    DesignationRepository.listDesignations(),
    EmploymentAssignmentRepository.getActiveAssignments()
  ])

  // Count active employees per designation
  const employeeCountMap = new Map<string, number>()
  activeAssignments.forEach(assignment => {
    if (assignment.designation_id) {
      employeeCountMap.set(
        assignment.designation_id,
        (employeeCountMap.get(assignment.designation_id) || 0) + 1
      )
    }
  })

  const designationsWithCounts: DesignationWithCount[] = designations.map(desg => ({
    ...desg,
    employeeCount: employeeCountMap.get(desg.designation_id) || 0
  }))

  const permissionsMap = await getEmployeePermissionsMap()

  return (
    <DesignationListClient
      designations={designationsWithCounts}
      permissionsMap={permissionsMap}
    />
  )
}

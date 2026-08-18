import * as React from 'react'
import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'
import { HistoryRegistry } from './HistoryRegistry'
import { PlatformService } from '@/services/PlatformService'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'

export const metadata = {
  title: 'Audit History — ElScore',
  description: 'Immutable audit trail of all platform events and data changes.',
}

export default async function HistoryPage() {
  try {
    await verifyPermission('platform.history')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // Fetch initial batch of audit records (newest 100)
  const [records, departments] = await Promise.all([
    PlatformService.listAuditLogs({ limit: 100 }),
    DepartmentRepository.listDepartments(),
  ])

  const deptList = departments.map((d) => ({
    department_id: d.department_id,
    name: d.name,
  }))

  return <HistoryRegistry initialRecords={records} departments={deptList} />
}

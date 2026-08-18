import { redirect } from 'next/navigation'
import { verifyPermission } from '@/lib/auth/permissions'
import { SalesService } from '@/services/SalesService'
import { getUserRoleContext } from './actions'
import { SalesClient } from './SalesClient'
import prisma from '@/lib/db/prisma'

export const metadata = {
  title: 'Sales Workspace | El Score OS',
}

export default async function Page() {
  let employeeId = ''
  let roleContext: any = null
  try {
    await verifyPermission('revenue.view')
    roleContext = await getUserRoleContext()
    employeeId = roleContext.employeeId
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // Fetch initial Sales Workspace metrics, lists, queues
  const workspaceData = await SalesService.getSalesWorkspaceData(employeeId, roleContext)

  // Fetch active employees
  const employeesRes = await prisma.employee.findMany({
    where: { status: 'Active' },
    select: { employee_id: true, first_name: true, last_name: true, employee_no: true },
    orderBy: { first_name: 'asc' },
  })

  // Fetch grades and syllabuses
  const [gradesRes, syllabusRes] = await Promise.all([
    prisma.master_grade.findMany({
      select: { grade_id: true, grade_name: true, display_order: true },
      orderBy: { display_order: 'asc' },
    }),
    prisma.master_syllabus.findMany({
      select: { syllabus_id: true, syllabus_name: true, display_order: true },
      orderBy: { display_order: 'asc' },
    })
  ])

  return (
    <SalesClient
      initialWorkspaceData={workspaceData}
      employees={employeesRes || []}
      grades={(gradesRes || []).map(g => ({ ...g, display_order: g.display_order ?? 0 }))}
      syllabus={(syllabusRes || []).map(s => ({ ...s, display_order: s.display_order ?? 0 }))}
    />
  )
}

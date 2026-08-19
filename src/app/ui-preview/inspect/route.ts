import { NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  try {
    // 1. Fetch tables via Prisma
    const employees = await prisma.employee.findMany()
    const accounts = await prisma.user_account.findMany()
    const roles = await prisma.employee_role.findMany({ include: { role: true } })
    const assignments = await prisma.employment_assignment.findMany()
    const relationships = await prisma.reporting_relationship.findMany()
    const departments = await prisma.department.findMany()
    const designations = await prisma.designation.findMany()

    // 2. Perform in-memory mapping/joining
    const enrichedEmployees = employees.map(emp => {
      const empAccounts = accounts.filter(a => a.employee_id === emp.employee_id)
      const empRoles = roles.filter(r => r.employee_id === emp.employee_id)
      const empAssignments = assignments.filter(a => a.employee_id === emp.employee_id)
      const empRelationships = relationships.filter(r => r.employee_id === emp.employee_id)

      return {
        ...emp,
        user_account: empAccounts,
        employee_role: empRoles,
        employment_assignment: empAssignments,
        reporting_relationship: empRelationships,
      }
    })

    // 3. Fetch system history/audit logs
    const history = await (prisma as any).history.findMany({
      orderBy: { timestamp: 'desc' },
    }).catch(() => [])

    // 4. Fetch notifications
    const notifications = await (prisma as any).notification.findMany({
      orderBy: { created_at: 'desc' },
    }).catch(() => [])

    const recipients = await (prisma as any).notification_recipient.findMany().catch(() => [])

    return NextResponse.json({
      success: true,
      employees: enrichedEmployees,
      departments,
      designations,
      authUsers: [], // Auth users no longer tracked via Supabase; managed via NextAuth/user_account table
      history,
      notification: notifications,
      notification_recipient: recipients,
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || err, stack: err.stack }, { status: 200 })
  }
}

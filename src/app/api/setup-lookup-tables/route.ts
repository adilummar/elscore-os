import { NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    // 1. Get recent leads
    const leads = await (prisma as any).lead.findMany({
      select: { lead_id: true, lead_no: true, parent_id: true },
      take: 10,
    })

    // 2. Get recent parents
    const parents = await (prisma as any).parent.findMany({
      select: { parent_id: true, parent_no: true, parent_name: true },
      take: 10,
    })

    // 3. Check if parent_id exists for a specific lead
    const specificLead = await (prisma as any).lead.findFirst({
      where: { lead_id: { startsWith: 'b6848283' } },
      select: { lead_id: true, lead_no: true, parent_id: true },
    })

    let specificParent = null
    if (specificLead?.parent_id) {
      specificParent = await (prisma as any).parent.findUnique({
        where: { parent_id: specificLead.parent_id },
        select: { parent_id: true, parent_no: true, parent_name: true },
      })
    }

    return NextResponse.json({
      success: true,
      leadErr: null,
      parentErr: null,
      specificLeadErr: null,
      leads,
      parents,
      specificLead,
      specificParent,
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}

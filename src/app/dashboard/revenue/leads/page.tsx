import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'
import { LeadRepository } from '@/repositories/LeadRepository'
import { ParentRepository } from '@/repositories/ParentRepository'
import type { Lead } from '@/repositories/LeadRepository'
import { LeadListClient } from './LeadListClient'
import { getUserRoleContext } from '../sales/actions'

export const metadata = {
  title: 'Lead Management',
}

export default async function LeadListPage() {
  let roleContext: any = {}
  try {
    await verifyPermission('lead.view')
    roleContext = await getUserRoleContext()
    if (roleContext.isSalesCounsellor && !roleContext.isCEO && !roleContext.isSalesHead) {
      redirect('/dashboard?error=' + encodeURIComponent('Access Denied: Sales Counsellors are restricted to My Leads in the Sales Workspace.'))
    }
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  // 1. Fetch raw leads via LeadRepository
  const rawLeads = await LeadRepository.getLeads()

  // 2. Extract unique parent IDs
  const parentIds = Array.from(new Set(rawLeads.map(l => l.parent_id).filter(Boolean)))

  // 3. Fetch matching parents via ParentRepository
  const parents = await ParentRepository.getParentsByIds(parentIds)

  // 4. Create a quick lookup map of parents
  const parentMap: Record<
    string,
    {
      parent_no: string
      parent_name: string
      phone_number: string
      email: string | null
      preferred_contact_method: string
      country: string
    }
  > = {}
  parents.forEach(p => {
    parentMap[p.parent_id] = {
      parent_no: p.parent_no,
      parent_name: p.parent_name,
      phone_number: p.phone_number,
      email: p.email,
      preferred_contact_method: p.preferred_contact_method,
      country: p.country
    }
  })

  // 5. Merge lead and parent details manually in memory to conform to UI Lead[] type
  const leads: Lead[] = rawLeads.map(l => ({
    ...l,
    parent: parentMap[l.parent_id] || null,
  }))

  const isReadOnly = roleContext.isExecManager || roleContext.isMarketing

  // Render the Client Component container, passing data safely as serialized JSON
  return <LeadListClient leads={leads} isReadOnly={isReadOnly} />
}

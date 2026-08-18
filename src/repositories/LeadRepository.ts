import prisma from '@/lib/db/prisma'
import type { lead, Prisma } from '@prisma/client'

export type Lead = lead
export type RawLead = lead

export type LeadWithParent = RawLead & {
  parent: {
    parent_no: string
    parent_name: string
    phone_number: string
    email: string | null
    preferred_contact_method: string
    country: string
  } | null
}

export class LeadRepository {
  static async getLeads(): Promise<RawLead[]> {
    return prisma.lead.findMany({ orderBy: { created_at: 'desc' } })
  }

  static async getLeadById(leadId: string): Promise<RawLead | null> {
    return prisma.lead.findUnique({ where: { lead_id: leadId } })
  }

  static async getLeadsByParentId(parentId: string): Promise<RawLead[]> {
    return prisma.lead.findMany({ where: { parent_id: parentId } })
  }

  static async getLeadsByIds(leadIds: string[]): Promise<RawLead[]> {
    if (leadIds.length === 0) return []
    return prisma.lead.findMany({
      where: { lead_id: { in: leadIds } },
    }) as unknown as Promise<RawLead[]>
  }

  static async getParentIdsForLeads(leadIds: string[]): Promise<string[]> {
    if (leadIds.length === 0) return []
    const leads = await prisma.lead.findMany({
      where: { lead_id: { in: leadIds } },
      select: { parent_id: true },
    })
    return Array.from(new Set(leads.map(l => l.parent_id).filter((id): id is string => id !== null)))
  }

  static async getUnassignedLeads(): Promise<RawLead[]> {
    return prisma.lead.findMany({
      where: { assigned_sales_id: null },
      orderBy: { created_at: 'desc' },
    })
  }

  static async getLeadsByAssignedSalesId(assignedSalesId: string): Promise<RawLead[]> {
    return prisma.lead.findMany({
      where: { assigned_sales_id: assignedSalesId },
      orderBy: { created_at: 'desc' },
    })
  }

  static async createLead(data: Prisma.leadUncheckedCreateInput): Promise<void> {
    await prisma.lead.create({ data })
  }

  static async updateLead(leadId: string, data: Prisma.leadUncheckedUpdateInput): Promise<void> {
    await prisma.lead.update({ where: { lead_id: leadId }, data })
  }

  static async deleteLead(leadId: string): Promise<void> {
    await prisma.lead.delete({ where: { lead_id: leadId } })
  }

  static async bulkUpdateStatus(leadIds: string[], status: string, qualificationStatus: string): Promise<void> {
    if (leadIds.length === 0) return
    await prisma.lead.updateMany({
      where: { lead_id: { in: leadIds } },
      data: {
        lead_status: status,
        qualification_status: qualificationStatus,
        updated_at: new Date(),
      },
    })
  }

  static async bulkDelete(leadIds: string[]): Promise<void> {
    if (leadIds.length === 0) return
    await prisma.lead.deleteMany({ where: { lead_id: { in: leadIds } } })
  }
}

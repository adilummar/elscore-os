import prisma from '@/lib/db/prisma'
import type { Prisma, admission } from '@prisma/client'

export type RawAdmission = admission

export class AdmissionRepository {
  static async getAdmissionsByLeadId(leadId: string): Promise<RawAdmission[]> {
    return prisma.admission.findMany({ where: { lead_id: leadId } })
  }

  static async getAdmissionsByLeadIds(leadIds: string[]): Promise<RawAdmission[]> {
    if (leadIds.length === 0) return []
    return prisma.admission.findMany({ where: { lead_id: { in: leadIds } } })
  }

  static async getAdmissionById(admissionId: string): Promise<RawAdmission | null> {
    return prisma.admission.findUnique({ where: { admission_id: admissionId } })
  }

  static async getAdmissionsBySalesExecutiveId(salesExecutiveId: string): Promise<RawAdmission[]> {
    return prisma.admission.findMany({ where: { sales_executive_id: salesExecutiveId } })
  }

  static async createAdmission(data: Prisma.admissionUncheckedCreateInput): Promise<RawAdmission> {
    return prisma.admission.create({ data })
  }

  static async updateAdmission(
    admissionId: string,
    updates: Prisma.admissionUpdateInput
  ): Promise<RawAdmission> {
    return prisma.admission.update({
      where: { admission_id: admissionId },
      data: { ...updates, updated_at: new Date() },
    })
  }
}

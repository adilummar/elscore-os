import prisma from '@/lib/db/prisma'
import type { demo, Prisma } from '@prisma/client'

export type RawDemo = demo

export class DemoRepository {
  static async getDemos(): Promise<RawDemo[]> {
    return prisma.demo.findMany({ orderBy: { demo_date: 'desc' } })
  }

  static async getDemosByLeadId(leadId: string): Promise<RawDemo[]> {
    return prisma.demo.findMany({ where: { lead_id: leadId } })
  }

  static async getDemosByLeadIds(leadIds: string[]): Promise<RawDemo[]> {
    if (leadIds.length === 0) return []
    return prisma.demo.findMany({ where: { lead_id: { in: leadIds } } })
  }

  static async getDemoById(demoId: string): Promise<RawDemo | null> {
    return prisma.demo.findUnique({ where: { demo_id: demoId } })
  }

  static async createDemo(data: Prisma.demoUncheckedCreateInput): Promise<RawDemo> {
    return prisma.demo.create({ data })
  }

  static async updateDemo(
    demoId: string,
    updates: Prisma.demoUncheckedUpdateInput
  ): Promise<RawDemo> {
    return prisma.demo.update({
      where: { demo_id: demoId },
      data: { ...updates, updated_at: new Date() },
    })
  }
}

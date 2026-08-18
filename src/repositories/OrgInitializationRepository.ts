import prisma from '@/lib/db/prisma'
import type { org_initialization, Prisma } from '@prisma/client'

export type RawOrgInitialization = org_initialization
export type OrgInitializationInsert = Prisma.org_initializationUncheckedCreateInput

export class OrgInitializationRepository {
  static async isInitialized(): Promise<boolean> {
    const count = await prisma.org_initialization.count()
    return count > 0
  }

  static async createInitRecord(data: OrgInitializationInsert): Promise<RawOrgInitialization> {
    return prisma.org_initialization.create({ data: data as Prisma.org_initializationUncheckedCreateInput })
  }

  static async getBootstrapCeoId(): Promise<string | null> {
    const record = await prisma.org_initialization.findFirst({
      select: { initialized_by: true },
    })
    return record?.initialized_by ?? null
  }
}

import prisma from '@/lib/db/prisma'
import type { operational_ownership, Prisma } from '@prisma/client'

export type OperationalOwnership = operational_ownership
export type OperationalOwnershipInsert = Prisma.operational_ownershipUncheckedCreateInput

export class OperationalOwnershipRepository {
  static async createOwnership(data: OperationalOwnershipInsert): Promise<OperationalOwnership> {
    return prisma.operational_ownership.create({ data: data as Prisma.operational_ownershipUncheckedCreateInput })
  }

  static async getActiveOwnershipForEntity(
    entity_type: string,
    entity_id: string
  ): Promise<OperationalOwnership | null> {
    return prisma.operational_ownership.findFirst({
      where: { entity_type, entity_id, is_active: true },
    })
  }

  static async updateOwnership(
    ownershipId: string,
    updates: Prisma.operational_ownershipUncheckedUpdateInput
  ): Promise<OperationalOwnership> {
    return prisma.operational_ownership.update({
      where: { ownership_id: ownershipId },
      data: { ...updates, updated_at: new Date() },
    })
  }

  static async listOwnershipsForOwner(ownerId: string): Promise<OperationalOwnership[]> {
    return prisma.operational_ownership.findMany({
      where: { owner_id: ownerId },
      orderBy: { created_at: 'desc' },
    })
  }
}
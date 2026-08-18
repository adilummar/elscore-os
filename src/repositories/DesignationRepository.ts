import prisma from '@/lib/db/prisma'
import type { designation, Prisma } from '@prisma/client'

export type RawDesignation = designation
export type DesignationInsert = Prisma.designationUncheckedCreateInput
export type DesignationUpdate = Prisma.designationUncheckedUpdateInput

export class DesignationRepository {
  static async getDesignationById(id: string): Promise<RawDesignation | null> {
    return prisma.designation.findUnique({ where: { designation_id: id } })
  }

  static async getDesignationByName(name: string): Promise<RawDesignation | null> {
    return prisma.designation.findUnique({ where: { name } })
  }

  static async listDesignations(): Promise<RawDesignation[]> {
    return prisma.designation.findMany({ orderBy: { name: 'asc' } })
  }

  static async createDesignation(data: DesignationInsert): Promise<RawDesignation> {
    return prisma.designation.create({ data })
  }

  static async updateDesignation(id: string, data: DesignationUpdate): Promise<RawDesignation> {
    return prisma.designation.update({ where: { designation_id: id }, data })
  }
}

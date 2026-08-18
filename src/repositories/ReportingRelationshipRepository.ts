import prisma from '@/lib/db/prisma'
import type { reporting_relationship, Prisma } from '@prisma/client'

export type RawReportingRelationship = reporting_relationship
export type ReportingRelationshipInsert = Prisma.reporting_relationshipUncheckedCreateInput
export type ReportingRelationshipUpdate = Prisma.reporting_relationshipUncheckedUpdateInput

export class ReportingRelationshipRepository {
  static async getActiveRelationshipByEmployeeId(
    employeeId: string
  ): Promise<RawReportingRelationship | null> {
    return prisma.reporting_relationship.findFirst({
      where: { employee_id: employeeId, is_active: true },
    })
  }

  static async getRelationshipById(
    relationshipId: string
  ): Promise<RawReportingRelationship | null> {
    return prisma.reporting_relationship.findUnique({
      where: { reporting_relationship_id: relationshipId },
    })
  }

  static async getHistoryByEmployeeId(employeeId: string): Promise<RawReportingRelationship[]> {
    return prisma.reporting_relationship.findMany({
      where: { employee_id: employeeId },
      orderBy: [{ effective_date: 'desc' }, { created_at: 'desc' }],
    })
  }

  static async createRelationship(
    data: ReportingRelationshipInsert
  ): Promise<RawReportingRelationship> {
    return prisma.reporting_relationship.create({
      data: data as Prisma.reporting_relationshipUncheckedCreateInput,
    })
  }

  static async updateRelationship(
    relationshipId: string,
    data: ReportingRelationshipUpdate
  ): Promise<RawReportingRelationship> {
    return prisma.reporting_relationship.update({
      where: { reporting_relationship_id: relationshipId },
      data: data as Prisma.reporting_relationshipUncheckedUpdateInput,
    })
  }

  static async getActiveRelationships(): Promise<RawReportingRelationship[]> {
    return prisma.reporting_relationship.findMany({ where: { is_active: true } })
  }

  static async deleteRelationship(relationshipId: string): Promise<void> {
    await prisma.reporting_relationship.delete({
      where: { reporting_relationship_id: relationshipId },
    })
  }
}

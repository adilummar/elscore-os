import prisma from '@/lib/db/prisma'
import type { operational_assignment, Prisma } from '@prisma/client'

export type OperationalAssignment = operational_assignment
export type OperationalAssignmentInsert = Prisma.operational_assignmentUncheckedCreateInput

export class OperationalAssignmentRepository {
  static async createAssignment(data: OperationalAssignmentInsert): Promise<OperationalAssignment> {
    return prisma.operational_assignment.create({ data })
  }

  static async getAssignmentById(assignmentId: string): Promise<OperationalAssignment | null> {
    return prisma.operational_assignment.findUnique({ where: { assignment_id: assignmentId } })
  }

  static async getActiveAssignmentForEntity(entityType: string, entityId: string): Promise<OperationalAssignment | null> {
    return prisma.operational_assignment.findFirst({
      where: { entity_type: entityType, entity_id: entityId, status: { in: ['Assigned', 'Accepted', 'Escalated'] } },
    })
  }

  static async updateAssignment(
    assignmentId: string,
    updates: Prisma.operational_assignmentUncheckedUpdateInput
  ): Promise<OperationalAssignment> {
    return prisma.operational_assignment.update({
      where: { assignment_id: assignmentId },
      data: { ...updates, updated_at: new Date() },
    })
  }

  static async listAssignmentsForEmployee(employeeId: string): Promise<OperationalAssignment[]> {
    return prisma.operational_assignment.findMany({
      where: { assigned_to: employeeId },
      orderBy: { created_at: 'desc' },
    })
  }

  static async listAllAssignments(): Promise<OperationalAssignment[]> {
    return prisma.operational_assignment.findMany({ orderBy: { created_at: 'desc' } })
  }

  static async findLastLeadAssignment(resetAt: string): Promise<OperationalAssignment | null> {
    return prisma.operational_assignment.findFirst({
      where: { entity_type: 'lead', created_at: { gt: new Date(resetAt) } },
      orderBy: { created_at: 'desc' },
    })
  }
}
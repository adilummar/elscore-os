import prisma from '@/lib/db/prisma'
import type { temporary_acting_assignment, Prisma } from '@prisma/client'

export type TemporaryActingAssignmentRecord = temporary_acting_assignment
export type TemporaryActingAssignmentInsert = Prisma.temporary_acting_assignmentUncheckedCreateInput
export type TemporaryActingAssignmentUpdate = Prisma.temporary_acting_assignmentUncheckedUpdateInput

export class TemporaryActingAssignmentRepository {
  static async createAssignment(
    data: TemporaryActingAssignmentInsert
  ): Promise<TemporaryActingAssignmentRecord> {
    return prisma.temporary_acting_assignment.create({
      data: data as Prisma.temporary_acting_assignmentUncheckedCreateInput,
    })
  }

  static async getAssignmentById(
    assignmentId: string
  ): Promise<TemporaryActingAssignmentRecord | null> {
    return prisma.temporary_acting_assignment.findUnique({
      where: { temporary_acting_assignment_id: assignmentId },
    })
  }

  static async listAllAssignments(): Promise<TemporaryActingAssignmentRecord[]> {
    return prisma.temporary_acting_assignment.findMany({
      orderBy: { start_date: 'desc' },
    })
  }

  static async listAssignmentsByEmployee(
    employeeId: string
  ): Promise<TemporaryActingAssignmentRecord[]> {
    return prisma.temporary_acting_assignment.findMany({
      where: { employee_id: employeeId },
      orderBy: { start_date: 'desc' },
    })
  }

  static async updateAssignment(
    assignmentId: string,
    updates: TemporaryActingAssignmentUpdate
  ): Promise<TemporaryActingAssignmentRecord> {
    return prisma.temporary_acting_assignment.update({
      where: { temporary_acting_assignment_id: assignmentId },
      data: updates as Prisma.temporary_acting_assignmentUncheckedUpdateInput,
    })
  }

  static async deleteAssignment(assignmentId: string): Promise<void> {
    await prisma.temporary_acting_assignment.delete({
      where: { temporary_acting_assignment_id: assignmentId },
    })
  }
}

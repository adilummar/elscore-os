import prisma from '@/lib/db/prisma'
import type { employment_assignment, Prisma } from '@prisma/client'

export type RawEmploymentAssignment = employment_assignment
export type EmploymentAssignmentInsert = Prisma.employment_assignmentUncheckedCreateInput
export type EmploymentAssignmentUpdate = Prisma.employment_assignmentUncheckedUpdateInput

export class EmploymentAssignmentRepository {
  static async getActiveAssignmentByEmployeeId(employeeId: string): Promise<RawEmploymentAssignment | null> {
    return prisma.employment_assignment.findFirst({
      where: { employee_id: employeeId, is_active: true },
    })
  }

  /**
   * Returns ALL active employment assignments for an employee.
   * Used for multi-department scenarios where an employee belongs to multiple departments.
   */
  static async getActiveAssignmentsByEmployeeId(employeeId: string): Promise<RawEmploymentAssignment[]> {
    return prisma.employment_assignment.findMany({
      where: { employee_id: employeeId, is_active: true },
      orderBy: { effective_date: 'desc' },
    })
  }


  static async getAssignmentById(assignmentId: string): Promise<RawEmploymentAssignment | null> {
    return prisma.employment_assignment.findUnique({
      where: { employment_assignment_id: assignmentId },
    })
  }

  static async getHistoryByEmployeeId(employeeId: string): Promise<RawEmploymentAssignment[]> {
    return prisma.employment_assignment.findMany({
      where: { employee_id: employeeId },
      orderBy: [{ effective_date: 'desc' }, { created_at: 'desc' }],
    })
  }

  static async createAssignment(data: EmploymentAssignmentInsert): Promise<RawEmploymentAssignment> {
    return prisma.employment_assignment.create({ data })
  }

  static async updateAssignment(assignmentId: string, data: EmploymentAssignmentUpdate): Promise<RawEmploymentAssignment> {
    return prisma.employment_assignment.update({
      where: { employment_assignment_id: assignmentId },
      data,
    })
  }

  static async getActiveAssignments(): Promise<RawEmploymentAssignment[]> {
    return prisma.employment_assignment.findMany({ where: { is_active: true } })
  }

  static async countActiveByDepartmentId(departmentId: string): Promise<number> {
    return prisma.employment_assignment.count({
      where: { department_id: departmentId, is_active: true },
    })
  }

  static async countActiveByDesignationId(designationId: string): Promise<number> {
    return prisma.employment_assignment.count({
      where: { designation_id: designationId, is_active: true },
    })
  }

  static async deleteAssignment(assignmentId: string): Promise<void> {
    await prisma.employment_assignment.delete({
      where: { employment_assignment_id: assignmentId },
    })
  }
}

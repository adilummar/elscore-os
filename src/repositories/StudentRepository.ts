import prisma from '@/lib/db/prisma'
import type { student, Prisma } from '@prisma/client'

export type RawStudent = student

export class StudentRepository {
  static async getStudentsByIds(studentIds: string[]): Promise<RawStudent[]> {
    if (studentIds.length === 0) return []
    return prisma.student.findMany({
      where: { student_id: { in: studentIds } },
    }) as unknown as Promise<RawStudent[]>
  }

  static async getStudentsByParentId(parentId: string): Promise<RawStudent[]> {
    return prisma.student.findMany({ where: { parent_id: parentId } })
  }

  static async createStudent(data: Prisma.studentUncheckedCreateInput): Promise<RawStudent> {
    return prisma.student.create({ data })
  }

  static async updateStudent(
    studentId: string,
    updates: Prisma.studentUncheckedUpdateInput
  ): Promise<RawStudent> {
    return prisma.student.update({
      where: { student_id: studentId },
      data: { ...updates, updated_at: new Date() },
    })
  }

  static async deleteStudent(studentId: string): Promise<void> {
    await prisma.student.delete({ where: { student_id: studentId } })
  }
}

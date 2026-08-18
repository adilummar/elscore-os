import prisma from '@/lib/db/prisma'
import type { department, Prisma } from '@prisma/client'

export type RawDepartment = department
export type DepartmentInsert = Prisma.departmentUncheckedCreateInput
export type DepartmentUpdate = Prisma.departmentUncheckedUpdateInput

export class DepartmentRepository {
  static async getDepartmentById(id: string): Promise<RawDepartment | null> {
    return prisma.department.findUnique({ where: { department_id: id } })
  }

  static async getDepartmentByName(name: string): Promise<RawDepartment | null> {
    return prisma.department.findUnique({ where: { name } })
  }

  static async listDepartments(): Promise<RawDepartment[]> {
    return prisma.department.findMany({ orderBy: { name: 'asc' } })
  }

  static async createDepartment(data: DepartmentInsert): Promise<RawDepartment> {
    return prisma.department.create({ data })
  }

  static async updateDepartment(id: string, data: DepartmentUpdate): Promise<RawDepartment> {
    return prisma.department.update({ where: { department_id: id }, data })
  }
}

import prisma from '@/lib/db/prisma'
import type { employee_role, Prisma } from '@prisma/client'

export type RawEmployeeRole = employee_role
export type EmployeeRoleInsert = Prisma.employee_roleUncheckedCreateInput
export type EmployeeRoleUpdate = Prisma.employee_roleUncheckedUpdateInput

export class EmployeeRoleRepository {
  static async listRolesByEmployeeId(employeeId: string): Promise<RawEmployeeRole[]> {
    return prisma.employee_role.findMany({ where: { employee_id: employeeId } })
  }

  static async listEmployeesByRoleId(roleId: string): Promise<RawEmployeeRole[]> {
    return prisma.employee_role.findMany({ where: { role_id: roleId } })
  }

  static async listAllEmployeeRoles(): Promise<RawEmployeeRole[]> {
    return prisma.employee_role.findMany()
  }

  static async createEmployeeRole(data: EmployeeRoleInsert): Promise<RawEmployeeRole> {
    return prisma.employee_role.create({ data })
  }

  static async removeEmployeeRole(employeeRoleId: string): Promise<void> {
    await prisma.employee_role.delete({ where: { employee_role_id: employeeRoleId } })
  }

  static async deleteRolesForEmployee(employeeId: string): Promise<void> {
    await prisma.employee_role.deleteMany({ where: { employee_id: employeeId } })
  }

  static async updateEmployeeRole(employeeRoleId: string, data: EmployeeRoleUpdate): Promise<RawEmployeeRole> {
    return prisma.employee_role.update({ where: { employee_role_id: employeeRoleId }, data })
  }
}

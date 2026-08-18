import prisma from '@/lib/db/prisma'
import type { role, Prisma } from '@prisma/client'

export type RawRole = role
export type RoleInsert = Prisma.roleUncheckedCreateInput
export type RoleUpdate = Prisma.roleUncheckedUpdateInput

export class RoleRepository {
  static async getRoleById(roleId: string): Promise<RawRole | null> {
    return prisma.role.findUnique({ where: { role_id: roleId } })
  }

  static async getRoleByName(name: string): Promise<RawRole | null> {
    return prisma.role.findFirst({ where: { name } })
  }

  static async listRoles(): Promise<RawRole[]> {
    return prisma.role.findMany({ orderBy: { name: 'asc' } })
  }

  static async createRole(data: RoleInsert): Promise<RawRole> {
    return prisma.role.create({ data: data as Prisma.roleUncheckedCreateInput })
  }

  static async updateRole(roleId: string, data: RoleUpdate): Promise<RawRole> {
    return prisma.role.update({
      where: { role_id: roleId },
      data: data as Prisma.roleUncheckedUpdateInput,
    })
  }
}

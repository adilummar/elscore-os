import prisma from '@/lib/db/prisma'
import type { permission, Prisma } from '@prisma/client'

export type RawPermission = permission
export type PermissionInsert = Prisma.permissionUncheckedCreateInput
export type PermissionUpdate = Prisma.permissionUncheckedUpdateInput

export class PermissionRepository {
  static async getPermissionById(permissionId: string): Promise<RawPermission | null> {
    return prisma.permission.findUnique({ where: { permission_id: permissionId } })
  }

  static async getPermissionByCode(code: string): Promise<RawPermission | null> {
    return prisma.permission.findFirst({ where: { code } })
  }

  static async listPermissions(): Promise<RawPermission[]> {
    return prisma.permission.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })
  }

  static async createPermission(data: PermissionInsert): Promise<RawPermission> {
    return prisma.permission.create({ data: data as Prisma.permissionUncheckedCreateInput })
  }

  static async updatePermission(permissionId: string, data: PermissionUpdate): Promise<RawPermission> {
    return prisma.permission.update({
      where: { permission_id: permissionId },
      data: data as Prisma.permissionUncheckedUpdateInput,
    })
  }
}

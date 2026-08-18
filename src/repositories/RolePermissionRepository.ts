import prisma from '@/lib/db/prisma'
import type { role_permission, Prisma } from '@prisma/client'

export type RawRolePermission = role_permission
export type RolePermissionInsert = Prisma.role_permissionUncheckedCreateInput
export type RolePermissionUpdate = Prisma.role_permissionUncheckedUpdateInput

export class RolePermissionRepository {
  static async listPermissionsByRoleId(roleId: string): Promise<RawRolePermission[]> {
    return prisma.role_permission.findMany({ where: { role_id: roleId } })
  }

  static async listAllRolePermissions(): Promise<RawRolePermission[]> {
    return prisma.role_permission.findMany()
  }

  static async createRolePermission(data: RolePermissionInsert): Promise<RawRolePermission> {
    return prisma.role_permission.create({ data: data as Prisma.role_permissionUncheckedCreateInput })
  }

  static async removeRolePermission(rolePermissionId: string): Promise<void> {
    await prisma.role_permission.delete({ where: { role_permission_id: rolePermissionId } })
  }

  static async deletePermissionsForRole(roleId: string): Promise<void> {
    await prisma.role_permission.deleteMany({ where: { role_id: roleId } })
  }

  static async updateRolePermission(
    rolePermissionId: string,
    data: RolePermissionUpdate
  ): Promise<RawRolePermission> {
    return prisma.role_permission.update({
      where: { role_permission_id: rolePermissionId },
      data: data as Prisma.role_permissionUncheckedUpdateInput,
    })
  }
}

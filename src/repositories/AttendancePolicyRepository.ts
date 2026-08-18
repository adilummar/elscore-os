import prisma from '@/lib/db/prisma'
import type { attendance_policy, Prisma } from '@prisma/client'

export type RawAttendancePolicy = attendance_policy
export type AttendancePolicyInsert = Prisma.attendance_policyCreateInput
export type AttendancePolicyUpdate = Prisma.attendance_policyUpdateInput

export class AttendancePolicyRepository {
  static async findAll(): Promise<RawAttendancePolicy[]> {
    return prisma.attendance_policy.findMany({ orderBy: { name: 'asc' } })
  }

  static async findActive(): Promise<RawAttendancePolicy[]> {
    return prisma.attendance_policy.findMany({
      where: { status: 'Active' },
      orderBy: { name: 'asc' },
    })
  }

  static async findById(id: string): Promise<RawAttendancePolicy | null> {
    return prisma.attendance_policy.findUnique({ where: { attendance_policy_id: id } })
  }

  static async findByName(name: string): Promise<RawAttendancePolicy | null> {
    return prisma.attendance_policy.findFirst({ where: { name } })
  }

  static async create(data: Prisma.attendance_policyUncheckedCreateInput): Promise<RawAttendancePolicy> {
    return prisma.attendance_policy.create({ data })
  }

  static async update(id: string, data: Prisma.attendance_policyUncheckedUpdateInput): Promise<RawAttendancePolicy> {
    return prisma.attendance_policy.update({
      where: { attendance_policy_id: id },
      data,
    })
  }

  static async setStatus(id: string, status: 'Active' | 'Inactive'): Promise<RawAttendancePolicy> {
    return prisma.attendance_policy.update({
      where: { attendance_policy_id: id },
      data: { status, updated_at: new Date() },
    })
  }
}

import prisma from '@/lib/db/prisma'
import type { attendance, Prisma } from '@prisma/client'

export type RawAttendance = attendance
export type AttendanceInsert = Prisma.attendanceUncheckedCreateInput
export type AttendanceUpdate = Prisma.attendanceUncheckedUpdateInput

export class AttendanceRepository {
  static async findActiveSession(employeeId: string, date: string): Promise<RawAttendance | null> {
    return prisma.attendance.findFirst({
      where: { employee_id: employeeId, work_date: date },
    })
  }

  static async findByEmployeeAndDate(employeeId: string, date: string): Promise<RawAttendance[]> {
    return prisma.attendance.findMany({
      where: { employee_id: employeeId, work_date: date },
      orderBy: { created_at: 'asc' },
    })
  }

  static async findById(id: string): Promise<RawAttendance | null> {
    return prisma.attendance.findUnique({ where: { attendance_id: id } })
  }

  static async findHistoryByEmployee(
    employeeId: string,
    options?: { from?: string; to?: string; limit?: number; offset?: number }
  ): Promise<RawAttendance[]> {
    return prisma.attendance.findMany({
      where: {
        employee_id: employeeId,
        ...(options?.from && { work_date: { gte: options.from } }),
        ...(options?.to && { work_date: { lte: options.to } }),
      },
      orderBy: { work_date: 'desc' },
      ...(options?.limit && { take: options.limit }),
      ...(options?.offset && { skip: options.offset }),
    })
  }

  static async findAllActiveByDate(date: string): Promise<RawAttendance[]> {
    return prisma.attendance.findMany({
      where: { work_date: date },
      orderBy: { check_in_at: 'asc' },
    })
  }

  static async findCorrectionsOf(originalId: string): Promise<RawAttendance[]> {
    // No correction_of column in current schema — return empty
    return []
  }

  static async create(data: AttendanceInsert): Promise<RawAttendance> {
    return prisma.attendance.create({ data: data as Prisma.attendanceUncheckedCreateInput })
  }

  static async update(id: string, data: AttendanceUpdate): Promise<RawAttendance> {
    return prisma.attendance.update({
      where: { attendance_id: id },
      data: data as Prisma.attendanceUncheckedUpdateInput,
    })
  }
}

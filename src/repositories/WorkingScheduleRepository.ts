import prisma from '@/lib/db/prisma'
import type { working_schedule, Prisma } from '@prisma/client'

export type RawWorkingSchedule = working_schedule
export type WorkingScheduleInsert = Prisma.working_scheduleUncheckedCreateInput
export type WorkingScheduleUpdate = Prisma.working_scheduleUncheckedUpdateInput

export class WorkingScheduleRepository {
  static async findAll(): Promise<RawWorkingSchedule[]> {
    return prisma.working_schedule.findMany({ orderBy: { name: 'asc' } })
  }

  static async findActive(): Promise<RawWorkingSchedule[]> {
    return prisma.working_schedule.findMany({
      where: { status: 'Active' },
      orderBy: { name: 'asc' },
    })
  }

  static async findById(id: string): Promise<RawWorkingSchedule | null> {
    return prisma.working_schedule.findUnique({ where: { working_schedule_id: id } })
  }

  static async findByName(name: string): Promise<RawWorkingSchedule | null> {
    return prisma.working_schedule.findFirst({ where: { name } })
  }

  static async create(data: WorkingScheduleInsert): Promise<RawWorkingSchedule> {
    return prisma.working_schedule.create({ data: data as Prisma.working_scheduleUncheckedCreateInput })
  }

  static async update(id: string, data: WorkingScheduleUpdate): Promise<RawWorkingSchedule> {
    return prisma.working_schedule.update({
      where: { working_schedule_id: id },
      data: data as Prisma.working_scheduleUncheckedUpdateInput,
    })
  }

  static async setStatus(id: string, status: 'Active' | 'Inactive'): Promise<RawWorkingSchedule> {
    return prisma.working_schedule.update({
      where: { working_schedule_id: id },
      data: { status, updated_at: new Date() },
    })
  }
}

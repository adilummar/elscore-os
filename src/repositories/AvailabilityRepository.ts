import prisma from '@/lib/db/prisma'
import type { availability, Prisma } from '@prisma/client'

export type RawAvailability = availability
export type AvailabilityInsert = Prisma.availabilityUncheckedCreateInput
export type AvailabilityUpdate = Prisma.availabilityUncheckedUpdateInput

export class AvailabilityRepository {
  static async findByEmployee(employeeId: string): Promise<RawAvailability[]> {
    return prisma.availability.findMany({
      where: { employee_id: employeeId },
      orderBy: { created_at: 'asc' },
    })
  }

  static async findRecurringByEmployeeAndDay(employeeId: string, dayOfWeek: string): Promise<RawAvailability[]> {
    return prisma.availability.findMany({
      where: { employee_id: employeeId, availability_type: 'Recurring', availability_date: dayOfWeek },
      orderBy: { start_time: 'asc' },
    })
  }

  static async findExceptionByEmployeeAndDate(employeeId: string, date: string): Promise<RawAvailability[]> {
    return prisma.availability.findMany({
      where: {
        employee_id: employeeId,
        availability_type: 'Exception',
        availability_date: date,
      },
      orderBy: { start_time: 'asc' },
    })
  }

  static async findAllRecurringByEmployee(employeeId: string): Promise<RawAvailability[]> {
    return prisma.availability.findMany({
      where: { employee_id: employeeId, availability_type: 'Recurring' },
      orderBy: [{ availability_date: 'asc' }, { start_time: 'asc' }],
    })
  }

  static async findExceptionsByEmployeeInRange(
    employeeId: string,
    from: string,
    to: string
  ): Promise<RawAvailability[]> {
    return prisma.availability.findMany({
      where: {
        employee_id: employeeId,
        availability_type: 'Exception',
        availability_date: { gte: from, lte: to },
      },
      orderBy: [{ availability_date: 'asc' }, { start_time: 'asc' }],
    })
  }

  static async findById(id: string): Promise<RawAvailability | null> {
    return prisma.availability.findUnique({ where: { availability_id: id } })
  }

  static async create(data: AvailabilityInsert): Promise<RawAvailability> {
    return prisma.availability.create({ data: data as Prisma.availabilityUncheckedCreateInput })
  }

  static async update(id: string, data: AvailabilityUpdate): Promise<RawAvailability> {
    return prisma.availability.update({
      where: { availability_id: id },
      data: data as Prisma.availabilityUncheckedUpdateInput,
    })
  }

  static async archive(id: string): Promise<RawAvailability> {
    return prisma.availability.delete({
      where: { availability_id: id },
    })
  }

  static async archiveRecurringByEmployeeAndDay(employeeId: string, dayOfWeek: string): Promise<void> {
    await prisma.availability.deleteMany({
      where: { employee_id: employeeId, availability_type: 'Recurring', availability_date: dayOfWeek },
    })
  }

  static async archiveExceptionByEmployeeAndDate(employeeId: string, date: string): Promise<void> {
    await prisma.availability.deleteMany({
      where: {
        employee_id: employeeId,
        availability_type: 'Exception',
        availability_date: date,
      },
    })
  }
}

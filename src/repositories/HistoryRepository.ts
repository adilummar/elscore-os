import prisma from '@/lib/db/prisma'
import type { history, Prisma } from '@prisma/client'

export type RawHistory = history
export type HistoryInsert = Prisma.historyUncheckedCreateInput

export class HistoryRepository {
  static async create(data: HistoryInsert): Promise<RawHistory> {
    return prisma.history.create({ data })
  }

  static async findById(id: string): Promise<RawHistory | null> {
    return prisma.history.findUnique({ where: { history_id: id } })
  }

  static async listByEntity(entityName: string, entityId: string): Promise<RawHistory[]> {
    return prisma.history.findMany({
      where: { entity_name: entityName, entity_id: entityId },
      orderBy: { timestamp: 'desc' },
    })
  }

  static async list(options?: {
    performerId?: string
    performerIds?: string[]
    departmentId?: string
    limit?: number
    offset?: number
  }): Promise<RawHistory[]> {
    return prisma.history.findMany({
      where: {
        ...(options?.performerId && { performed_by: options.performerId }),
        ...(options?.performerIds?.length && { performed_by: { in: options.performerIds } }),
        ...(options?.departmentId && { department_id: options.departmentId }),
      },
      orderBy: { timestamp: 'desc' },
      ...(options?.limit && { take: options.limit }),
      ...(options?.offset && { skip: options.offset }),
    })
  }
}

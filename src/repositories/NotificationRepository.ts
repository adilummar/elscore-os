import prisma from '@/lib/db/prisma'
import type { notification, Prisma } from '@prisma/client'

export type RawNotification = notification
export type NotificationInsert = Prisma.notificationUncheckedCreateInput

export class NotificationRepository {
  static async create(data: NotificationInsert): Promise<RawNotification> {
    return prisma.notification.create({ data })
  }

  static async findById(id: string): Promise<RawNotification | null> {
    return prisma.notification.findUnique({ where: { notification_id: id } })
  }

  static async delete(id: string): Promise<void> {
    await prisma.notification.delete({ where: { notification_id: id } })
  }
}

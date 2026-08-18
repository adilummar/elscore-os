import prisma from '@/lib/db/prisma'
import type { notification_recipient, Prisma } from '@prisma/client'

export type RawNotificationRecipient = notification_recipient
export type NotificationRecipientInsert = Prisma.notification_recipientUncheckedCreateInput
export type NotificationRecipientUpdate = Prisma.notification_recipientUncheckedUpdateInput

export class NotificationRecipientRepository {
  static async create(data: NotificationRecipientInsert): Promise<RawNotificationRecipient> {
    return prisma.notification_recipient.create({ data })
  }

  static async update(id: string, data: NotificationRecipientUpdate): Promise<RawNotificationRecipient> {
    return prisma.notification_recipient.update({
      where: { notification_recipient_id: id },
      data,
    })
  }

  static async findById(id: string): Promise<RawNotificationRecipient | null> {
    return prisma.notification_recipient.findUnique({
      where: { notification_recipient_id: id },
    })
  }

  static async findByNotificationAndRecipient(
    notificationId: string,
    recipientId: string
  ): Promise<RawNotificationRecipient | null> {
    return prisma.notification_recipient.findUnique({
      where: { notification_id_recipient_id: { notification_id: notificationId, recipient_id: recipientId } },
    })
  }

  static async listByRecipient(
    recipientId: string,
    options?: { isRead?: boolean; isArchived?: boolean; limit?: number; offset?: number }
  ): Promise<RawNotificationRecipient[]> {
    return prisma.notification_recipient.findMany({
      where: {
        recipient_id: recipientId,
        ...(options?.isRead !== undefined && { is_read: options.isRead }),
        ...(options?.isArchived !== undefined && { is_archived: options.isArchived }),
      },
      orderBy: { delivered_at: 'desc' },
      ...(options?.limit && { take: options.limit }),
      ...(options?.offset && { skip: options.offset }),
    })
  }
}

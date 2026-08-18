'use server'

import { revalidatePath } from 'next/cache'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { PlatformService } from '@/services/PlatformService'
import { notificationSchema, NotificationInput } from '@/lib/validation/platform.schema'
import type { RawNotification } from '@/repositories/NotificationRepository'
import type { RawNotificationRecipient } from '@/repositories/NotificationRecipientRepository'

// ============================================================
// Shared typed response wrapper
// ============================================================

type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string }

// ============================================================
// Notification Server Actions
// ============================================================

/**
 * Creates and dispatches a new notification to one or more recipients.
 * Requires: notification.create permission.
 */
export async function createNotificationAction(
  input: NotificationInput
): Promise<ActionResult<RawNotification>> {
  // 1. Permission guard
  try {
    await verifyPermission('notification.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Validate input with safeParse (never throw on validation)
  const validation = notificationSchema.safeParse(input)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid notification input.',
    }
  }

  // 3. Delegate to PlatformService
  try {
    const notification = await PlatformService.sendNotification(validation.data)
    revalidatePath('/dashboard/platform/notifications')
    return { success: true, data: notification }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create notification.' }
  }
}

/**
 * Marks a specific notification as read for the current authenticated recipient.
 * Requires: notification.read permission.
 */
export async function markNotificationReadAction(
  notificationId: string
): Promise<ActionResult<RawNotificationRecipient>> {
  // 1. Permission guard
  try {
    await verifyPermission('notification.read')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Resolve current employee as the recipient
  let recipientId: string
  try {
    recipientId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 3. Delegate to PlatformService
  try {
    const record = await PlatformService.markNotificationRead(notificationId, recipientId)
    revalidatePath('/dashboard/platform/notifications')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to mark notification as read.' }
  }
}

/**
 * Marks a specific notification as unread for the current authenticated recipient.
 * Requires: notification.read permission.
 */
export async function markNotificationUnreadAction(
  notificationId: string
): Promise<ActionResult<RawNotificationRecipient>> {
  // 1. Permission guard
  try {
    await verifyPermission('notification.read')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Resolve current employee as the recipient
  let recipientId: string
  try {
    recipientId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 3. Delegate to PlatformService
  try {
    const record = await PlatformService.markNotificationUnread(notificationId, recipientId)
    revalidatePath('/dashboard/platform/notifications')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to mark notification as unread.' }
  }
}

/**
 * Archives a notification in the current recipient's inbox.
 * Requires: notification.archive permission.
 */
export async function archiveNotificationAction(
  notificationId: string
): Promise<ActionResult<RawNotificationRecipient>> {
  // 1. Permission guard
  try {
    await verifyPermission('notification.archive')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Resolve current employee as the recipient
  let recipientId: string
  try {
    recipientId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 3. Delegate to PlatformService
  try {
    const record = await PlatformService.archiveNotification(notificationId, recipientId)
    revalidatePath('/dashboard/platform/notifications')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive notification.' }
  }
}

/**
 * Deletes (soft-signals) a notification event by ID.
 * Note: The database trigger blocks hard-delete operations on notification.
 * This action is restricted to system administrators or notification owners.
 * Requires: notification.delete permission.
 */
export async function deleteNotificationAction(
  notificationId: string
): Promise<ActionResult<undefined>> {
  // 1. Permission guard
  try {
    await verifyPermission('notification.delete')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Delegate to PlatformService (routes to NotificationRepository.delete)
  try {
    await PlatformService.deleteNotification(notificationId)
    revalidatePath('/dashboard/platform/notifications')
    return { success: true, data: undefined }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to delete notification.' }
  }
}

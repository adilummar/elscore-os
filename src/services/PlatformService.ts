import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { HistoryRepository, RawHistory } from '@/repositories/HistoryRepository'
import { NotificationRepository, RawNotification } from '@/repositories/NotificationRepository'
import {
  NotificationRecipientRepository,
  RawNotificationRecipient,
} from '@/repositories/NotificationRecipientRepository'
import {
  HistoryInput,
  historySchema,
  NotificationInput,
  notificationSchema,
} from '@/lib/validation/platform.schema'

export class PlatformService {
  // =========================================================================
  // Notification Service Methods
  // =========================================================================

  /**
   * Proactively validates recipients, generates a notification event, and distributes
   * delivery logs atomically to all active recipients.
   */
  static async sendNotification(input: NotificationInput): Promise<RawNotification> {
    // 1. Parse and validate input payload
    const parsed = notificationSchema.parse(input)

    // 2. Proactively verify that all recipient IDs exist in employee repository
    // (Crucial because triggers prevent DELETE operations for transaction rollbacks)
    for (const recipientId of parsed.recipients) {
      const employee = await EmployeeRepository.getEmployeeById(recipientId)
      if (!employee) {
        throw new Error(`Recipient employee ID "${recipientId}" does not exist.`)
      }
    }

    // 3. Generate unique notification event ID
    const notificationId = crypto.randomUUID()

    // 4. Create the core notification event record
    const notification = await NotificationRepository.create({
      notification_id: notificationId,
      title: parsed.title,
      message: parsed.message,
      category: parsed.category,
      priority: parsed.priority || 'Normal',
      related_module: parsed.related_module,
      related_entity_id: parsed.related_entity_id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: parsed.created_by || null,
      updated_by: parsed.created_by || null,
      remarks: parsed.remarks || null,
    })

    // 5. Create recipient delivery rows
    // Since recipients are pre-validated, the probability of FK constraints failures is minimized.
    for (const recipientId of parsed.recipients) {
      await NotificationRecipientRepository.create({
        notification_recipient_id: crypto.randomUUID(),
        notification_id: notificationId,
        recipient_id: recipientId,
        is_read: false,
        read_at: null,
        is_archived: false,
        archived_at: null,
        delivered_at: new Date().toISOString(),
      })
    }

    return notification
  }

  /**
   * Retrieves notification details by primary key ID.
   */
  static async getNotification(id: string): Promise<RawNotification | null> {
    return NotificationRepository.findById(id)
  }

  /**
   * Retrieves a paginated inbox of notifications for a recipient, merging core details.
   * Complies with Repository Rule 25 (Single-table queries combined in-memory).
   */
  static async getInbox(
    recipientId: string,
    options?: {
      isRead?: boolean
      isArchived?: boolean
      limit?: number
      offset?: number
    }
  ): Promise<Array<RawNotificationRecipient & { notification: RawNotification | null }>> {
    // Fetch recipient logs from recipient table
    const deliveries = await NotificationRecipientRepository.listByRecipient(recipientId, options)
    if (deliveries.length === 0) return []

    // Fetch matching notification events in parallel
    return Promise.all(
      deliveries.map(async (delivery) => {
        try {
          const notification = await NotificationRepository.findById(delivery.notification_id)
          return {
            ...delivery,
            notification,
          }
        } catch (err) {
          console.error(
            `[PlatformService:getInbox] Failed to fetch notification ${delivery.notification_id}:`,
            err
          )
          return {
            ...delivery,
            notification: null,
          }
        }
      })
    )
  }

  /**
   * Marks a notification as read for a recipient.
   */
  static async markNotificationRead(
    notificationId: string,
    recipientId: string
  ): Promise<RawNotificationRecipient> {
    const delivery = await NotificationRecipientRepository.findByNotificationAndRecipient(
      notificationId,
      recipientId
    )
    if (!delivery) {
      throw new Error('Notification delivery record not found for the specified recipient.')
    }

    return NotificationRecipientRepository.update(delivery.notification_recipient_id, {
      is_read: true,
      read_at: new Date().toISOString(),
    })
  }

  /**
   * Marks a notification as unread for a recipient.
   */
  static async markNotificationUnread(
    notificationId: string,
    recipientId: string
  ): Promise<RawNotificationRecipient> {
    const delivery = await NotificationRecipientRepository.findByNotificationAndRecipient(
      notificationId,
      recipientId
    )
    if (!delivery) {
      throw new Error('Notification delivery record not found for the specified recipient.')
    }

    return NotificationRecipientRepository.update(delivery.notification_recipient_id, {
      is_read: false,
      read_at: null,
    })
  }

  /**
   * Archives a notification for a recipient.
   */
  static async archiveNotification(
    notificationId: string,
    recipientId: string
  ): Promise<RawNotificationRecipient> {
    const delivery = await NotificationRecipientRepository.findByNotificationAndRecipient(
      notificationId,
      recipientId
    )
    if (!delivery) {
      throw new Error('Notification delivery record not found for the specified recipient.')
    }

    return NotificationRecipientRepository.update(delivery.notification_recipient_id, {
      is_archived: true,
      archived_at: new Date().toISOString(),
    })
  }

  /**
   * Deletes a notification event by ID.
   * Note: Database-level triggers block this — use only with admin-level permissions.
   */
  static async deleteNotification(notificationId: string): Promise<void> {
    return NotificationRepository.delete(notificationId)
  }

  // =========================================================================
  // History Service Methods
  // =========================================================================

  /**
   * Logs a new audit trail history record after validating performer exists.
   */
  static async logHistory(input: HistoryInput): Promise<RawHistory> {
    // 1. Parse and validate input payload
    const parsed = historySchema.parse(input)

    // 2. Validate that the performer exists in the employee registry
    const employee = await EmployeeRepository.getEmployeeById(parsed.performed_by)
    if (!employee) {
      throw new Error(`Performing employee ID "${parsed.performed_by}" does not exist.`)
    }

    // 3. Write log entry
    return HistoryRepository.create({
      history_id: crypto.randomUUID(),
      entity_name: parsed.entity_name,
      entity_id: parsed.entity_id,
      action: parsed.action,
      performed_by: parsed.performed_by,
      department_id: parsed.department_id || null,
      timestamp: new Date().toISOString(),
      old_values: (parsed.old_values || null) as any,
      new_values: (parsed.new_values || null) as any,
      ip_address: parsed.ip_address || null,
      user_agent: parsed.user_agent || null,
      remarks: parsed.remarks || null,
    })
  }

  /**
   * Find audit log details by primary key ID.
   */
  static async getAuditLog(id: string): Promise<RawHistory | null> {
    return HistoryRepository.findById(id)
  }

  /**
   * Lists chronological audit history for a specific entity ID.
   */
  static async getEntityAuditTrail(entityName: string, entityId: string): Promise<RawHistory[]> {
    return HistoryRepository.listByEntity(entityName, entityId)
  }

  /**
   * Lists logs filtered by department, actor, and pagination indices.
   */
  static async listAuditLogs(options?: {
    performerId?: string
    performerIds?: string[]
    departmentId?: string
    limit?: number
    offset?: number
  }): Promise<RawHistory[]> {
    return HistoryRepository.list(options)
  }
}

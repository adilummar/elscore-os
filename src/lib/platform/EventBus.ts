import { PlatformService } from '@/services/PlatformService'
import type { HistoryInput, NotificationInput } from '@/lib/validation/platform.schema'
import type { PlatformEventName } from './platform.events'

export interface EventBusPayload {
  // Audit parameters
  audit?: {
    entityName: string
    entityId: string
    action: PlatformEventName
    performedBy: string
    departmentId?: string | null
    oldValues?: Record<string, any> | null
    newValues?: Record<string, any> | null
    ipAddress?: string | null
    userAgent?: string | null
    remarks?: string | null
  }
  // Business Timeline parameters
  timeline?: {
    entityName: string // e.g., 'Lead', 'Task', etc.
    entityId: string // target record UUID
    action: string // descriptive timeline event description
    performedBy: string
    departmentId?: string | null
    remarks?: string | null
    metadata?: Record<string, any> | null // changes or info stored in new_values
  }
  // Notifications parameters
  notifications?: Array<{
    title: string
    message: string
    category: NotificationInput['category']
    priority?: NotificationInput['priority']
    relatedModule: string
    relatedEntityId?: string | null
    createdBy?: string | null
    remarks?: string | null
    recipients: string[]
  }>
}

export class EventBus {
  /**
   * Dispatches events asynchronously to Platform Service.
   * Completely fire-and-forget: handles all internal errors to protect the main transaction.
   */
  static emit(payload: EventBusPayload): void {
    // Run asynchronously
    Promise.resolve().then(async () => {
      const promises: Array<Promise<any>> = []

      // 1. Queue System History (Audit Log)
      if (payload.audit) {
        const auditData = payload.audit
        promises.push(
          PlatformService.logHistory({
            entity_name: auditData.entityName,
            entity_id: auditData.entityId,
            action: auditData.action,
            performed_by: auditData.performedBy,
            department_id: auditData.departmentId || null,
            old_values: auditData.oldValues || null,
            new_values: auditData.newValues || null,
            ip_address: auditData.ipAddress || null,
            user_agent: auditData.userAgent || null,
            remarks: auditData.remarks || null,
          }).catch((err) => {
            console.error('[EventBus:emit] Failed to log audit history:', err.message)
          })
        )
      }

      // 2. Queue Business Timeline (tagged row in history table)
      if (payload.timeline) {
        const timelineData = payload.timeline
        promises.push(
          PlatformService.logHistory({
            entity_name: '__timeline__', // timeline discriminator
            entity_id: timelineData.entityId,
            action: `Timeline:${timelineData.entityName}:${timelineData.action}`,
            performed_by: timelineData.performedBy,
            department_id: timelineData.departmentId || null,
            new_values: timelineData.metadata || null,
            remarks: timelineData.remarks || null,
          }).catch((err) => {
            console.error('[EventBus:emit] Failed to log business timeline:', err.message)
          })
        )
      }

      // 3. Queue Notifications
      if (payload.notifications && payload.notifications.length > 0) {
        for (const notif of payload.notifications) {
          promises.push(
            PlatformService.sendNotification({
              title: notif.title,
              message: notif.message,
              category: notif.category,
              priority: notif.priority || 'Normal',
              related_module: notif.relatedModule,
              related_entity_id: notif.relatedEntityId || null,
              created_by: notif.createdBy || null,
              remarks: notif.remarks || null,
              recipients: notif.recipients,
            }).catch((err) => {
              console.error('[EventBus:emit] Failed to send notification:', err.message)
            })
          )
        }
      }

      if (promises.length > 0) {
        await Promise.allSettled(promises)
      }
    })
  }
}

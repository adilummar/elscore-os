import { z } from 'zod'

const uuidSchema = z.string().uuid({ message: 'Must be a valid UUID.' })

/**
 * Validation schema for creating a notification event.
 */
export const notificationSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters.')
    .max(255, 'Title cannot exceed 255 characters.'),
  message: z.string().min(5, 'Message must be at least 5 characters.'),
  category: z.enum([
    'Employee',
    'Lead',
    'Demo',
    'Academic',
    'Sales',
    'Finance',
    'Attendance',
    'Task',
    'Approval',
    'System',
    'Security',
  ]),
  priority: z.enum(['Low', 'Normal', 'High', 'Critical']).optional().default('Normal'),
  related_module: z
    .string()
    .min(2, 'Related module must be at least 2 characters.')
    .max(100, 'Related module cannot exceed 100 characters.'),
  related_entity_id: uuidSchema.nullable().optional(),
  created_by: uuidSchema.nullable().optional(),
  remarks: z.string().nullable().optional(),
  recipients: z
    .array(uuidSchema)
    .min(1, 'Notification must have at least one recipient.'),
})

/**
 * Validation schema for creating a history/audit log entry.
 */
export const historySchema = z.object({
  entity_name: z
    .string()
    .min(2, 'Entity name must be at least 2 characters.')
    .max(100, 'Entity name cannot exceed 100 characters.'),
  entity_id: uuidSchema,
  action: z
    .string()
    .min(2, 'Action must be at least 2 characters.')
    .max(50, 'Action cannot exceed 50 characters.'),
  performed_by: uuidSchema,
  department_id: uuidSchema.nullable().optional(),
  old_values: z.record(z.string(), z.any()).nullable().optional(),
  new_values: z.record(z.string(), z.any()).nullable().optional(),
  ip_address: z.string().max(45).nullable().optional(),
  user_agent: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
})

export type NotificationInput = z.infer<typeof notificationSchema>
export type HistoryInput = z.infer<typeof historySchema>

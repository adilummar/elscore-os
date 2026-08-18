import { z } from 'zod'

const uuidSchema = z.string().uuid({ message: 'Must be a valid UUID.' })
const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: 'Must be a valid date in YYYY-MM-DD format.',
})

export const taskTypeSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.').max(100, 'Name cannot exceed 100 characters.'),
  department_id: uuidSchema,
  status: z.enum(['Active', 'Inactive', 'Archived']).optional().default('Active'),
})

export const taskSchema = z.object({
  task_type_id: uuidSchema,
  title: z.string().min(5, 'Title must be at least 5 characters.').max(150, 'Title cannot exceed 150 characters.'),
  description: z.string().nullable().optional(),
  department_id: uuidSchema,
  assigned_to: uuidSchema,
  assigned_by: uuidSchema,
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  status: z.enum([
    'Pending',
    'In Progress',
    'On Hold',
    'Completed',
    'Verified',
    'Closed',
    'Cancelled',
  ]).optional().default('Pending'),
  parent_task_id: uuidSchema.nullable().optional(),
  module: z.string().nullable().optional(),
  verification_required: z.boolean().default(false),
  remarks: z.string().nullable().optional(),
  due_date: dateStringSchema,
})

export const temporaryActingAssignmentSchema = z.object({
  employee_id: uuidSchema,
  acting_role_id: uuidSchema,
  start_date: dateStringSchema,
  end_date: dateStringSchema,
  status: z.enum(['Active', 'Inactive', 'Expired']).optional().default('Active'),
}).refine(data => {
  const start = new Date(data.start_date)
  const end = new Date(data.end_date)
  return end >= start
}, {
  message: 'End date must be greater than or equal to start date.',
  path: ['end_date'],
})

export type TaskTypeInput = z.infer<typeof taskTypeSchema>
export type TaskInput = z.infer<typeof taskSchema>
export type TemporaryActingAssignmentInput = z.infer<typeof temporaryActingAssignmentSchema>

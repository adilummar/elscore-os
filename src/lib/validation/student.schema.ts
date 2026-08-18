import { z } from 'zod'

export const studentValidationSchema = z.object({
  student_name: z
    .string()
    .trim()
    .min(1, 'Student name is required')
    .max(255, 'Student name must not exceed 255 characters'),
  status: z.enum(['active', 'inactive'], {
    message: 'Invalid student status'
  })
})

export type StudentInput = z.infer<typeof studentValidationSchema>

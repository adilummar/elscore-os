import { z } from 'zod'

export const employeeValidationSchema = z.object({
  first_name: z.string().min(1, 'First name is required.').max(100, 'First name is too long.'),
  last_name: z.string().min(1, 'Last name is required.').max(100, 'Last name is too long.'),
  email: z.string().email('Invalid email address.').min(1, 'Email is required.'),
  phone_number: z.string()
    .min(5, 'Phone number is too short.')
    .max(20, 'Phone number is too long.')
    .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format.'),
  address: z.string().max(500, 'Address is too long.').optional().nullable(),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format.'),
  status: z.enum([
    'Selected', 'Joining', 'Probation', 'Confirmed', 'Active', 'On Leave', 'Resigned', 'Terminated', 'Archived'
  ]).default('Selected')
})

export const userAccountValidationSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters.')
    .max(50, 'Username is too long.')
    .regex(/^[a-zA-Z0-9_\-]+$/, 'Username can only contain alphanumeric characters, underscores, and hyphens.'),
  status: z.enum(['Active', 'Inactive', 'Locked']).default('Active'),
  user_id: z.string().uuid().optional().nullable()
})

export const employmentAssignmentValidationSchema = z.object({
  department_id: z.string().uuid().optional().nullable(),
  designation_id: z.string().uuid().optional().nullable(),
  reporting_manager_id: z.string().uuid().optional().nullable(),
  working_schedule_id: z.string().uuid().optional().nullable(),
  attendance_policy_id: z.string().uuid().optional().nullable(),
  employment_status: z.enum([
    'Selected', 'Joining', 'Probation', 'Confirmed', 'Active', 'On Leave', 'Resigned', 'Terminated', 'Archived'
  ]).default('Probation'),
  employment_type: z.enum([
    'Full Time', 'Part Time', 'Online Full Time', 'Online Part Time', 'Online Tutor', 'Freelancer', 'Contract'
  ]),
  effective_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Effective date must be YYYY-MM-DD.').optional(),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD.').optional().nullable()
})

export const reportingRelationshipValidationSchema = z.object({
  manager_id: z.string().uuid().optional().nullable(),
  effective_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Effective date must be YYYY-MM-DD.').optional(),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD.').optional().nullable()
})

export type EmployeeInput = z.infer<typeof employeeValidationSchema>
export type UserAccountInput = z.infer<typeof userAccountValidationSchema>
export type EmploymentAssignmentInput = z.infer<typeof employmentAssignmentValidationSchema>
export type ReportingRelationshipInput = z.infer<typeof reportingRelationshipValidationSchema>


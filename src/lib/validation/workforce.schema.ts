import { z } from 'zod'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/
const VALID_DAYS = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
] as const
type DayOfWeek = typeof VALID_DAYS[number]

// ─── Working Schedule ─────────────────────────────────────────────────────────

export const workingScheduleSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Schedule name must be at least 2 characters.')
      .max(100, 'Schedule name must not exceed 100 characters.')
      .trim(),
    schedule_type: z.string(),
    status: z.enum(['Active', 'Inactive']).default('Active'),
  })

// ─── Attendance Policy ────────────────────────────────────────────────────────

export const attendancePolicySchema = z.object({
  name: z
    .string()
    .min(2, 'Policy name must be at least 2 characters.')
    .max(100, 'Policy name must not exceed 100 characters.')
    .trim(),
  attendance_requirement: z.enum(['Required', 'Optional', 'Not Required']),
  description: z.string().max(500, 'Description must not exceed 500 characters.').optional(),
  status: z.enum(['Active', 'Inactive']).default('Active'),
})

// ─── Check In ────────────────────────────────────────────────────────────────

export const checkInSchema = z.object({
  employee_id: z.string().uuid('Invalid employee ID.'),
  attendance_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
  remarks: z.string().max(500, 'Remarks must not exceed 500 characters.').optional(),
})

// ─── Break / Resume / Check Out ──────────────────────────────────────────────

export const attendanceSessionActionSchema = z.object({
  attendance_id: z.string().uuid('Invalid attendance ID.'),
  remarks: z.string().max(500, 'Remarks must not exceed 500 characters.').optional(),
})

// ─── Attendance Correction ────────────────────────────────────────────────────

export const attendanceCorrectionSchema = z
  .object({
    original_attendance_id: z.string().uuid('Invalid original attendance ID.'),
    check_in_at: z.string().datetime({ message: 'check_in_at must be a valid ISO datetime.' }).optional().nullable(),
    check_out_at: z.string().datetime({ message: 'check_out_at must be a valid ISO datetime.' }).optional().nullable(),
    remarks: z
      .string()
      .min(10, 'Correction reason must be at least 10 characters.')
      .max(1000, 'Correction reason must not exceed 1000 characters.'),
  })
  .refine(
    (data) => {
      if (data.check_in_at && data.check_out_at) {
        return new Date(data.check_out_at) > new Date(data.check_in_at)
      }
      return true
    },
    { message: 'Check-out time must be after check-in time.', path: ['check_out_at'] }
  )

// ─── Recurring Availability ───────────────────────────────────────────────────

export const recurringAvailabilitySchema = z
  .object({
    employee_id: z.string().uuid('Invalid employee ID.'),
    day_of_week: z.enum(VALID_DAYS),
    start_time: z.string().regex(TIME_REGEX, 'Start time must be in HH:MM format (24-hour).'),
    end_time: z.string().regex(TIME_REGEX, 'End time must be in HH:MM format (24-hour).'),
    is_available: z.boolean().default(true),
    notes: z.string().max(500, 'Notes must not exceed 500 characters.').optional(),
  })
  .refine(
    (data) => {
      const [sh, sm] = data.start_time.split(':').map(Number)
      const [eh, em] = data.end_time.split(':').map(Number)
      return eh * 60 + em > sh * 60 + sm
    },
    { message: 'End time must be after start time.', path: ['end_time'] }
  )

// ─── Calendar Exception Availability ─────────────────────────────────────────

export const availabilityExceptionSchema = z
  .object({
    employee_id: z.string().uuid('Invalid employee ID.'),
    exception_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Exception date must be in YYYY-MM-DD format.'),
    start_time: z.string().regex(TIME_REGEX, 'Start time must be in HH:MM format (24-hour).'),
    end_time: z.string().regex(TIME_REGEX, 'End time must be in HH:MM format (24-hour).'),
    is_available: z.boolean().default(true),
    notes: z.string().max(500, 'Notes must not exceed 500 characters.').optional(),
  })
  .refine(
    (data) => {
      const [sh, sm] = data.start_time.split(':').map(Number)
      const [eh, em] = data.end_time.split(':').map(Number)
      return eh * 60 + em > sh * 60 + sm
    },
    { message: 'End time must be after start time.', path: ['end_time'] }
  )

// ─── Assign Schedule to Employee ──────────────────────────────────────────────

export const assignScheduleSchema = z.object({
  employee_id: z.string().uuid('Invalid employee ID.'),
  working_schedule_id: z.string().uuid('Invalid working schedule ID.'),
  effective_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Effective date must be in YYYY-MM-DD format.'),
})

// ─── Assign Policy to Employee ────────────────────────────────────────────────

export const assignPolicySchema = z.object({
  employee_id: z.string().uuid('Invalid employee ID.'),
  attendance_policy_id: z.string().uuid('Invalid attendance policy ID.'),
  effective_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Effective date must be in YYYY-MM-DD format.'),
})

// ─── Exported Types ───────────────────────────────────────────────────────────

export type WorkingScheduleInput = z.infer<typeof workingScheduleSchema>
export type AttendancePolicyInput = z.infer<typeof attendancePolicySchema>
export type CheckInInput = z.infer<typeof checkInSchema>
export type AttendanceSessionActionInput = z.infer<typeof attendanceSessionActionSchema>
export type AttendanceCorrectionInput = z.infer<typeof attendanceCorrectionSchema>
export type RecurringAvailabilityInput = z.infer<typeof recurringAvailabilitySchema>
export type AvailabilityExceptionInput = z.infer<typeof availabilityExceptionSchema>
export type AssignScheduleInput = z.infer<typeof assignScheduleSchema>
export type AssignPolicyInput = z.infer<typeof assignPolicySchema>
export type { DayOfWeek }

import { z } from 'zod'

export const parentValidationSchema = z.object({
  // Progressive Lead Profiling: Parent Name is optional.
  // z.preprocess() runs BEFORE type evaluation, ensuring null/undefined/"" all
  // coerce to "" unconditionally — fixing the Zod .optional()/.transform() ordering
  // bug where the transform was skipped when the field was absent.
  // The output is always string, satisfying the database NOT NULL constraint.
  // Never substitute with fake placeholders (e.g. "Unknown", "Guest", "N/A").
  parent_name: z.preprocess(
    val => {
      if (val === null || val === undefined) return ''
      if (typeof val === 'string') return val.trim()
      return ''
    },
    z.string().max(255, 'Parent name must not exceed 255 characters')
  ),
  phone_number: z
    .string()
    .trim()
    .min(5, 'Phone number must be at least 5 digits')
    .max(50, 'Phone number must not exceed 50 digits')
    .regex(/^[+\d\s().-]+$/, 'Invalid phone number format'),
  email: z
    .string()
    .trim()
    .email('Invalid email address format')
    .max(255, 'Email must not exceed 255 characters')
    .or(z.literal(''))
    .or(z.null())
    .optional()
    .transform(val => (val === '' || val === undefined) ? null : val),
  preferred_contact_method: z.enum(['Phone Call', 'WhatsApp', 'Email'], {
    message: 'Invalid preferred contact method'
  }).optional()
})

export type ParentInput = z.infer<typeof parentValidationSchema>

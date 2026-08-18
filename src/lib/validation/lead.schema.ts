import { z } from 'zod'
import { parentValidationSchema } from './parent.schema'
import { LeadStatus } from '../constants/leadStatus'

export const leadValidationSchema = parentValidationSchema.extend({
  lead_source: z
    .string()
    .trim()
    .min(1, 'Lead source is required')
    .max(100, 'Lead source must not exceed 100 characters'),
  marketing_campaign: z
    .string()
    .trim()
    .max(100, 'Campaign name must not exceed 100 characters')
    .or(z.literal(''))
    .or(z.null())
    .optional()
    .transform(val => (val === '' || val === undefined) ? null : val),
  priority: z.enum(['high', 'medium', 'low']).or(z.null()).optional(),
  remarks: z
    .string()
    .trim()
    .max(2000, 'Remarks must not exceed 2000 characters')
    .or(z.literal(''))
    .or(z.null())
    .optional()
    .transform(val => (val === '' || val === undefined) ? null : val),
  lead_status: z.nativeEnum(LeadStatus, {
    message: 'Invalid lead status'
  })
})

export type LeadInput = z.infer<typeof leadValidationSchema>

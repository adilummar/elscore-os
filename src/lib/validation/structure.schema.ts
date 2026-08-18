import { z } from 'zod'

export const departmentValidationSchema = z.object({
  name: z.string()
    .min(2, 'Department name must be at least 2 characters.')
    .max(100, 'Department name is too long.')
    .trim(),
  status: z.enum(['Active', 'Inactive', 'Archived']).default('Active')
})

export const designationValidationSchema = z.object({
  name: z.string()
    .min(2, 'Designation title must be at least 2 characters.')
    .max(100, 'Designation title is too long.')
    .trim(),
  status: z.enum(['Active', 'Inactive', 'Archived']).default('Active')
})

export type DepartmentInput = z.infer<typeof departmentValidationSchema>
export type DesignationInput = z.infer<typeof designationValidationSchema>

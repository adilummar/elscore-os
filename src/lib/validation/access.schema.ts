import { z } from 'zod'

export const roleValidationSchema = z.object({
  name: z.string()
    .min(2, 'Role name must be at least 2 characters.')
    .max(100, 'Role name is too long.')
    .trim(),
  status: z.enum(['Active', 'Inactive', 'Archived']).default('Active')
})

export const permissionValidationSchema = z.object({
  name: z.string()
    .min(2, 'Permission name must be at least 2 characters.')
    .max(100, 'Permission name is too long.')
    .trim(),
  code: z.string()
    .min(2, 'Permission code must be at least 2 characters.')
    .max(100, 'Permission code is too long.')
    .regex(/^[a-z0-9_\-:]+$/, 'Permission code can only contain lowercase letters, numbers, underscores, hyphens, and colons.')
    .trim(),
  category: z.string()
    .min(2, 'Category must be at least 2 characters.')
    .max(50, 'Category name is too long.')
    .trim(),
  status: z.enum(['Active', 'Inactive', 'Archived']).default('Active')
})

export const employeeRoleValidationSchema = z.object({
  employee_id: z.string().uuid('Invalid employee ID.'),
  role_id: z.string().uuid('Invalid role ID.'),
  is_primary: z.boolean().default(false)
})

export const rolePermissionValidationSchema = z.object({
  role_id: z.string().uuid('Invalid role ID.'),
  permission_id: z.string().uuid('Invalid permission ID.'),
  scope: z.enum(['Own', 'Team', 'Department', 'Organization']).default('Own')
})

export type RoleInput = z.infer<typeof roleValidationSchema>
export type PermissionInput = z.infer<typeof permissionValidationSchema>
export type EmployeeRoleInput = z.infer<typeof employeeRoleValidationSchema>
export type RolePermissionInput = z.infer<typeof rolePermissionValidationSchema>

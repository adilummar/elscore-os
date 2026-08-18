'use server'

import { revalidatePath } from 'next/cache'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { OrganizationStructureService } from '@/services/OrganizationStructureService'
import {
  departmentValidationSchema,
  designationValidationSchema,
  DepartmentInput,
  DesignationInput
} from '@/lib/validation/structure.schema'

// =====================================================================
// Department Server Actions
// =====================================================================

export async function createDepartmentAction(input: DepartmentInput) {
  try {
    await verifyPermission('department.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = departmentValidationSchema.safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid department input.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const department = await OrganizationStructureService.createDepartment(validation.data, performerId)
    revalidatePath('/dashboard/org/departments')
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: department }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create department.' }
  }
}

export async function updateDepartmentAction(id: string, input: Partial<DepartmentInput>) {
  try {
    await verifyPermission('department.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // Partial validation
  const validation = departmentValidationSchema.partial().safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid department updates.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const department = await OrganizationStructureService.updateDepartment(id, validation.data, performerId)
    revalidatePath('/dashboard/org/departments')
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: department }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update department.' }
  }
}

export async function archiveDepartmentAction(id: string) {
  try {
    await verifyPermission('department.archive')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const department = await OrganizationStructureService.updateDepartment(id, { status: 'Archived' }, performerId)
    revalidatePath('/dashboard/org/departments')
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: department }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive department.' }
  }
}

// =====================================================================
// Designation Server Actions
// =====================================================================

export async function createDesignationAction(input: DesignationInput) {
  try {
    await verifyPermission('designation.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = designationValidationSchema.safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid designation input.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const designation = await OrganizationStructureService.createDesignation(validation.data, performerId)
    revalidatePath('/dashboard/org/designations')
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: designation }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create designation.' }
  }
}

export async function updateDesignationAction(id: string, input: Partial<DesignationInput>) {
  try {
    await verifyPermission('designation.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // Partial validation
  const validation = designationValidationSchema.partial().safeParse(input)
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message || 'Invalid designation updates.' }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const designation = await OrganizationStructureService.updateDesignation(id, validation.data, performerId)
    revalidatePath('/dashboard/org/designations')
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: designation }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update designation.' }
  }
}

export async function archiveDesignationAction(id: string) {
  try {
    await verifyPermission('designation.archive')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    const designation = await OrganizationStructureService.updateDesignation(id, { status: 'Archived' }, performerId)
    revalidatePath('/dashboard/org/designations')
    revalidatePath('/dashboard/org/employees')
    return { success: true, data: designation }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to archive designation.' }
  }
}

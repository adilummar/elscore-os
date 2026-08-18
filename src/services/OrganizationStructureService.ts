import { DepartmentRepository, RawDepartment } from '@/repositories/DepartmentRepository'
import { DesignationRepository, RawDesignation } from '@/repositories/DesignationRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { DepartmentInput, DesignationInput } from '@/lib/validation/structure.schema'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

export class OrganizationStructureService {
  // =====================================================================
  // Department Service Methods
  // =====================================================================

  static async createDepartment(input: DepartmentInput, performerId?: string): Promise<RawDepartment> {
    // 1. Verify unique name constraint
    const existing = await DepartmentRepository.getDepartmentByName(input.name)
    if (existing) {
      throw new Error(`Department with name "${input.name}" already exists.`)
    }

    // 2. Insert record
    const department = await DepartmentRepository.createDepartment({
      name: input.name,
      status: input.status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'department',
          entityId: department.department_id,
          action: PlatformEvents.DEPARTMENT_CREATED,
          performedBy: performerId,
          departmentId: department.department_id,
        },
        timeline: {
          entityName: 'Department',
          entityId: department.department_id,
          action: `Created department "${department.name}"`,
          performedBy: performerId,
          departmentId: department.department_id,
        }
      })
    }

    return department
  }

  static async updateDepartment(
    id: string,
    input: Partial<DepartmentInput>,
    performerId?: string
  ): Promise<RawDepartment> {
    const existingDept = await DepartmentRepository.getDepartmentById(id)
    if (!existingDept) {
      throw new Error('Department not found.')
    }

    // If changing name, verify uniqueness
    if (input.name && input.name !== existingDept.name) {
      const duplicate = await DepartmentRepository.getDepartmentByName(input.name)
      if (duplicate) {
        throw new Error(`Department with name "${input.name}" already exists.`)
      }
    }

    // If deactivating, verify no active employee assignments are linked
    if (input.status && input.status !== 'Active' && existingDept.status === 'Active') {
      const activeEmployeeCount = await EmploymentAssignmentRepository.countActiveByDepartmentId(id)
      if (activeEmployeeCount > 0) {
        throw new Error(`Cannot deactivate department "${existingDept.name}" because it has ${activeEmployeeCount} active employee assignments.`)
      }
    }

    const department = await DepartmentRepository.updateDepartment(id, {
      ...input,
      updated_at: new Date().toISOString()
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'department',
          entityId: id,
          action: PlatformEvents.DEPARTMENT_UPDATED,
          performedBy: performerId,
          departmentId: id,
        },
        timeline: {
          entityName: 'Department',
          entityId: id,
          action: `Updated department details for "${department.name}"`,
          performedBy: performerId,
          departmentId: id,
        }
      })
    }

    return department
  }

  // =====================================================================
  // Designation Service Methods
  // =====================================================================

  static async createDesignation(input: DesignationInput, performerId?: string): Promise<RawDesignation> {
    // 1. Verify unique name constraint
    const existing = await DesignationRepository.getDesignationByName(input.name)
    if (existing) {
      throw new Error(`Designation with title "${input.name}" already exists.`)
    }

    // 2. Insert record
    const designation = await DesignationRepository.createDesignation({
      name: input.name,
      status: input.status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'designation',
          entityId: designation.designation_id,
          action: PlatformEvents.DESIGNATION_CREATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Designation',
          entityId: designation.designation_id,
          action: `Created designation "${designation.name}"`,
          performedBy: performerId,
        }
      })
    }

    return designation
  }

  static async updateDesignation(
    id: string,
    input: Partial<DesignationInput>,
    performerId?: string
  ): Promise<RawDesignation> {
    const existingDesg = await DesignationRepository.getDesignationById(id)
    if (!existingDesg) {
      throw new Error('Designation not found.')
    }

    // If changing name, verify uniqueness
    if (input.name && input.name !== existingDesg.name) {
      const duplicate = await DesignationRepository.getDesignationByName(input.name)
      if (duplicate) {
        throw new Error(`Designation with title "${input.name}" already exists.`)
      }
    }

    // If deactivating, verify no active employee assignments are linked
    if (input.status && input.status !== 'Active' && existingDesg.status === 'Active') {
      const activeEmployeeCount = await EmploymentAssignmentRepository.countActiveByDesignationId(id)
      if (activeEmployeeCount > 0) {
        throw new Error(`Cannot deactivate designation "${existingDesg.name}" because it has ${activeEmployeeCount} active employee assignments.`)
      }
    }

    const designation = await DesignationRepository.updateDesignation(id, {
      ...input,
      updated_at: new Date().toISOString()
    })

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'designation',
          entityId: id,
          action: PlatformEvents.DESIGNATION_UPDATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'Designation',
          entityId: id,
          action: `Updated designation details for "${designation.name}"`,
          performedBy: performerId,
        }
      })
    }

    return designation
  }
}

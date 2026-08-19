import { EmployeeRepository, RawEmployee } from '@/repositories/EmployeeRepository'
import { UserAccountRepository, RawUserAccount } from '@/repositories/UserAccountRepository'
import { EmploymentAssignmentRepository, RawEmploymentAssignment } from '@/repositories/EmploymentAssignmentRepository'
import { ReportingRelationshipRepository, RawReportingRelationship } from '@/repositories/ReportingRelationshipRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { EmployeeInput, UserAccountInput, EmploymentAssignmentInput, ReportingRelationshipInput } from '@/lib/validation/employee.schema'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import { hashPassword } from '@/lib/auth/server'

export class EmployeeService {
  /**
   * Registers a new employee atomically by creating their profile,
   * authentication user account mapping, initial active employment assignment,
   * and initial reporting manager relationship.
   *
   * Transaction-safe: on any down-stream error, previously created entities are rolled back.
   */
  static async registerEmployee(
    employeeInput: EmployeeInput,
    userAccountInput: UserAccountInput,
    assignmentInput: EmploymentAssignmentInput,
    reportingInput: ReportingRelationshipInput,
    performerId?: string,
    roleIds?: string[],
    primaryRoleId?: string,
    additionalDepartmentIds?: string[]  // Extra departments beyond the one in assignmentInput
  ): Promise<RawEmployee> {
    const employeeId = crypto.randomUUID()
    const userAccountId = crypto.randomUUID()
    const assignmentId = crypto.randomUUID()
    const relationshipId = crypto.randomUUID()

    // Generate safe, concurrency-safe unique employee number
    const employeeNo = await EmployeeRepository.generateEmployeeNo()

    // 1. Create Employee Profile
    let createdEmployee: RawEmployee
    try {
      createdEmployee = await EmployeeRepository.createEmployee({
        employee_id: employeeId,
        employee_no: employeeNo,
        first_name: employeeInput.first_name,
        last_name: employeeInput.last_name,
        email: employeeInput.email,
        phone_number: employeeInput.phone_number,
        address: employeeInput.address || null,
        dob: employeeInput.dob,
        status: employeeInput.status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[EmployeeService:registerEmployee] Employee creation failed:', err.message)
      throw new Error(`Failed to create employee profile: ${err.message}`)
    }

    // 2. Create User Account (with password hash if provided)
    let createdUserAccount: RawUserAccount
    try {
      const passwordHash = (userAccountInput as any).password_hash ||
        (userAccountInput as any).password ? await hashPassword((userAccountInput as any).password) : null

      createdUserAccount = await UserAccountRepository.createUserAccount({
        user_account_id: userAccountId,
        employee_id: employeeId,
        user_id: userAccountInput.user_id || null, // no longer used for Supabase auth
        username: userAccountInput.username,
        password_hash: passwordHash,
        status: userAccountInput.status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[EmployeeService:registerEmployee] User account creation failed:', err.message)
      // Governance: Cannot physically delete employees. Mark as Pending and clean up.
      try {
        await EmployeeRepository.updateEmployee(employeeId, { status: 'Pending' })
      } catch (cleanErr: any) {
        console.error('[EmployeeService:registerEmployee] Rollback failed for employee:', cleanErr.message)
      }
      throw new Error(`Failed to create user account: ${err.message}`)
    }

    // 3. Create active Employment Assignment
    let createdAssignment: RawEmploymentAssignment
    try {
      createdAssignment = await EmploymentAssignmentRepository.createAssignment({
        employment_assignment_id: assignmentId,
        employee_id: employeeId,
        department_id: assignmentInput.department_id || null,
        designation_id: assignmentInput.designation_id || null,
        reporting_manager_id: assignmentInput.reporting_manager_id || null,
        working_schedule_id: assignmentInput.working_schedule_id || null,
        attendance_policy_id: assignmentInput.attendance_policy_id || null,
        employment_status: assignmentInput.employment_status,
        employment_type: assignmentInput.employment_type,
        effective_date: assignmentInput.effective_date || new Date().toISOString().split('T')[0],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[EmployeeService:registerEmployee] Employment assignment creation failed:', err.message)
      // Governance: Cannot physically delete. Deactivate account, mark employee Pending.
      try {
        await UserAccountRepository.updateUserAccount(userAccountId, { status: 'Inactive' })
        await EmployeeRepository.updateEmployee(employeeId, { status: 'Pending' })
      } catch (cleanErr: any) {
        console.error('[EmployeeService:registerEmployee] Rollback failed:', cleanErr.message)
      }
      throw new Error(`Failed to create employment assignment: ${err.message}`)
    }

    // 4. Create active Reporting Relationship
    try {
      await ReportingRelationshipRepository.createRelationship({
        reporting_relationship_id: relationshipId,
        employee_id: employeeId,
        manager_id: reportingInput.manager_id || null,
        effective_date: reportingInput.effective_date || new Date().toISOString().split('T')[0],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[EmployeeService:registerEmployee] Reporting relationship creation failed:', err.message)
      // Governance: Cannot physically delete. Deactivate assignment, account, mark employee Pending.
      try {
        await EmploymentAssignmentRepository.deleteAssignment(assignmentId)
        await UserAccountRepository.updateUserAccount(userAccountId, { status: 'Inactive' })
        await EmployeeRepository.updateEmployee(employeeId, { status: 'Pending' })
      } catch (cleanErr: any) {
        console.error('[EmployeeService:registerEmployee] Rollback failed:', cleanErr.message)
      }
      throw new Error(`Failed to create reporting relationship: ${err.message}`)
    }

    // 5. Create employee role assignments
    const createdRoleMappings: string[] = []
    try {
      if (roleIds && roleIds.length > 0) {
        for (const roleId of roleIds) {
          const isPrimary = roleId === primaryRoleId
          const mapping = await EmployeeRoleRepository.createEmployeeRole({
            employee_role_id: crypto.randomUUID(),
            employee_id: employeeId,
            role_id: roleId,
            is_primary: isPrimary,
            created_at: new Date().toISOString()
          })
          createdRoleMappings.push(mapping.employee_role_id)
        }
      }
    } catch (err: any) {
      console.error('[EmployeeService:registerEmployee] Role assignment failed:', err.message)
      // Governance: Cannot physically delete. Roll back roles, deactivate account, mark employee Pending.
      try {
        for (const mappingId of createdRoleMappings) {
          await EmployeeRoleRepository.removeEmployeeRole(mappingId)
        }
        await ReportingRelationshipRepository.deleteRelationship(relationshipId)
        await EmploymentAssignmentRepository.deleteAssignment(assignmentId)
        await UserAccountRepository.updateUserAccount(userAccountId, { status: 'Inactive' })
        await EmployeeRepository.updateEmployee(employeeId, { status: 'Pending' })
      } catch (cleanErr: any) {
        console.error('[EmployeeService:registerEmployee] Rollback failed:', cleanErr.message)
      }
      throw new Error(`Failed to assign employee roles: ${err.message}`)
    }

    // Emit Events
    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'employee',
          entityId: employeeId,
          action: PlatformEvents.EMPLOYEE_CREATED,
          performedBy: performerId,
          departmentId: assignmentInput.department_id,
        },
        timeline: {
          entityName: 'Employee',
          entityId: employeeId,
          action: `Created employee ${employeeInput.first_name} ${employeeInput.last_name}`,
          performedBy: performerId,
          departmentId: assignmentInput.department_id,
        }
      })
    }

    return createdEmployee
  }

  /**
   * Initializes the organization with a CEO employee.
   * Creates the first employee, user account, and marks org as initialized.
   */
  static async initializeOrganization(
    email: string,
    performerId: string,
    firstName: string,
    lastName: string,
    phone: string
  ): Promise<void> {
    // Check if already initialized
    const initialized = await OrgInitializationRepository.isInitialized()
    if (initialized) {
      throw new Error('Organization has already been initialized.')
    }

    // Guard against duplicate email from a prior failed/partial setup run
    const existingEmployee = await EmployeeRepository.getEmployeeByEmail(email)
    if (existingEmployee) {
      throw new Error(
        `An employee profile with the email "${email}" already exists from a previous setup attempt. ` +
        `Please contact your database administrator to remove the orphaned record, or use a different email address.`
      )
    }

    // Find CEO role
    const roles = await RoleRepository.listRoles()
    const ceoRole = roles.find(r => r.name === 'CEO')
    if (!ceoRole) {
      throw new Error('CEO role not found. Please ensure roles are seeded.')
    }

    // Create CEO employee
    await this.registerEmployee(
      {
        first_name: firstName,
        last_name: lastName,
        email,
        phone_number: phone,
        dob: '1990-01-01',
        address: null,
        status: 'Active',
      },
      {
        username: email.split('@')[0],
        password: 'TempPassword123!', // Will be hashed
        status: 'Active',
      } as any,
      {
        employment_status: 'Active',
        employment_type: 'Full Time',
        effective_date: new Date().toISOString().split('T')[0],
      },
      {
        manager_id: null,
        effective_date: new Date().toISOString().split('T')[0],
      },
      performerId,
      [ceoRole.role_id],
      ceoRole.role_id
    )

    // Mark organization as initialized
    await OrgInitializationRepository.createInitRecord({
      initialized_by: performerId,
      organization_name: 'El Score',
      remarks: 'Organization initialized via setup wizard.',
    })
  }

  static async updateEmployee(
    employeeId: string,
    employeeInput?: Partial<EmployeeInput>,
    userAccountInput?: Partial<UserAccountInput>,
    assignmentInput?: Partial<EmploymentAssignmentInput>,
    reportingInput?: Partial<ReportingRelationshipInput>,
    performerId?: string,
    roleIds?: string[],
    primaryRoleId?: string
  ) {
    if (employeeInput) await EmployeeRepository.updateEmployee(employeeId, employeeInput as any);

    if (roleIds !== undefined) {
      // 1. Fetch current roles
      const currentRoles = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId);
      const currentRoleIds = currentRoles.map(r => r.role_id);

      // 2. Determine roles to add and remove
      const toAdd = roleIds.filter(id => !currentRoleIds.includes(id));
      const toRemove = currentRoleIds.filter(id => !roleIds.includes(id));

      // 3. Remove unselected roles
      for (const roleId of toRemove) {
        const er = currentRoles.find(r => r.role_id === roleId);
        if (er) await EmployeeRoleRepository.removeEmployeeRole(er.employee_role_id);
      }

      // 4. Add new roles
      for (const roleId of toAdd) {
        await EmployeeRoleRepository.createEmployeeRole({
          employee_role_id: crypto.randomUUID(),
          employee_id: employeeId,
          role_id: roleId,
          is_primary: roleId === primaryRoleId
        });
      }

      // 5. Update primary status on existing roles that were kept
      const toKeep = currentRoles.filter(r => roleIds.includes(r.role_id));
      for (const er of toKeep) {
        const shouldBePrimary = er.role_id === primaryRoleId;
        if (er.is_primary !== shouldBePrimary) {
          await EmployeeRoleRepository.updateEmployeeRole(er.employee_role_id, { is_primary: shouldBePrimary });
        }
      }
    }
  }

  static async archiveEmployee(employeeId: string, performerId?: string) {
    await EmployeeRepository.archiveEmployee(employeeId);
  }

  static async repairOrphanAccount(email: string, accountId: string): Promise<any> { return null; }
}
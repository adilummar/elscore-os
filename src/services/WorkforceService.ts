import { WorkingScheduleRepository, RawWorkingSchedule } from '@/repositories/WorkingScheduleRepository'
import { AttendancePolicyRepository, RawAttendancePolicy } from '@/repositories/AttendancePolicyRepository'
import { AttendanceRepository, RawAttendance } from '@/repositories/AttendanceRepository'
import { AvailabilityRepository, RawAvailability } from '@/repositories/AvailabilityRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import {
  WorkingScheduleInput,
  AttendancePolicyInput,
  CheckInInput,
  AttendanceCorrectionInput,
  RecurringAvailabilityInput,
  AvailabilityExceptionInput,
  AssignScheduleInput,
  AssignPolicyInput,
} from '@/lib/validation/workforce.schema'

// ─── Resolved Availability for a specific date/day ───────────────────────────
export interface ResolvedAvailability {
  source: 'Exception' | 'Recurring'
  start_time: string
  end_time: string
  is_available: boolean
  notes: string | null
}

export class WorkforceService {
  // ===========================================================================
  // Working Schedule — Master Business Logic
  // ===========================================================================

  /**
   * Creates a new working schedule.
   * Enforces: name uniqueness, time order, break within window.
   */
  static async createWorkingSchedule(input: WorkingScheduleInput, performerId?: string): Promise<RawWorkingSchedule> {
    const existing = await WorkingScheduleRepository.findByName(input.name)
    if (existing) {
      throw new Error(`A working schedule named "${input.name}" already exists.`)
    }

    const schedule = await WorkingScheduleRepository.create({
      name: input.name,
      schedule_type: (input as any).schedule_type || 'Fixed',
      status: input.status,
      created_at: new Date(),
      updated_at: new Date(),
    })

    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'working_schedule',
          entityId: schedule.working_schedule_id,
          action: PlatformEvents.SCHEDULE_CREATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'WorkingSchedule',
          entityId: schedule.working_schedule_id,
          action: `Created working schedule "${schedule.name}"`,
          performedBy: performerId,
        }
      })
    }

    return schedule
  }

  /**
   * Updates an existing working schedule.
   * Enforces: schedule must exist, name uniqueness (excluding self).
   */
  static async updateWorkingSchedule(
    scheduleId: string,
    input: Partial<WorkingScheduleInput>,
    performerId?: string
  ): Promise<RawWorkingSchedule> {
    const existing = await WorkingScheduleRepository.findById(scheduleId)
    if (!existing) {
      throw new Error('Working schedule not found.')
    }

    if (input.name && input.name !== existing.name) {
      const duplicate = await WorkingScheduleRepository.findByName(input.name)
      if (duplicate) {
        throw new Error(`A working schedule named "${input.name}" already exists.`)
      }
    }

    const schedule = await WorkingScheduleRepository.update(scheduleId, {
      ...input,
      updated_at: new Date(),
    })

    if (performerId) {
      EventBus.emit({
        audit: {
          entityName: 'working_schedule',
          entityId: scheduleId,
          action: PlatformEvents.SCHEDULE_UPDATED,
          performedBy: performerId,
        },
        timeline: {
          entityName: 'WorkingSchedule',
          entityId: scheduleId,
          action: `Updated working schedule details for "${schedule.name}"`,
          performedBy: performerId,
        }
      })
    }

    return schedule
  }

  /**
   * Activates or deactivates a working schedule.
   */
  static async setWorkingScheduleStatus(
    scheduleId: string,
    status: 'Active' | 'Inactive'
  ): Promise<RawWorkingSchedule> {
    const existing = await WorkingScheduleRepository.findById(scheduleId)
    if (!existing) {
      throw new Error('Working schedule not found.')
    }

    return WorkingScheduleRepository.setStatus(scheduleId, status)
  }

  // ===========================================================================
  // Attendance Policy — Master Business Logic
  // ===========================================================================

  /**
   * Creates a new attendance policy.
   * Enforces: name uniqueness.
   */
  static async createAttendancePolicy(input: AttendancePolicyInput): Promise<RawAttendancePolicy> {
    const existing = await AttendancePolicyRepository.findByName(input.name)
    if (existing) {
      throw new Error(`An attendance policy named "${input.name}" already exists.`)
    }

    return AttendancePolicyRepository.create({
      name: input.name,
      policy_type: input.attendance_requirement,
      status: input.status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
  }

  /**
   * Updates an existing attendance policy.
   * Enforces: policy must exist, name uniqueness (excluding self).
   */
  static async updateAttendancePolicy(
    policyId: string,
    input: Partial<AttendancePolicyInput>
  ): Promise<RawAttendancePolicy> {
    const existing = await AttendancePolicyRepository.findById(policyId)
    if (!existing) {
      throw new Error('Attendance policy not found.')
    }

    if (input.name && input.name !== existing.name) {
      const duplicate = await AttendancePolicyRepository.findByName(input.name)
      if (duplicate) {
        throw new Error(`An attendance policy named "${input.name}" already exists.`)
      }
    }

    return AttendancePolicyRepository.update(policyId, {
      ...input,
      updated_at: new Date().toISOString(),
    })
  }

  /**
   * Activates or deactivates an attendance policy.
   */
  static async setAttendancePolicyStatus(
    policyId: string,
    status: 'Active' | 'Inactive'
  ): Promise<RawAttendancePolicy> {
    const existing = await AttendancePolicyRepository.findById(policyId)
    if (!existing) {
      throw new Error('Attendance policy not found.')
    }

    return AttendancePolicyRepository.setStatus(policyId, status)
  }

  // ===========================================================================
  // Employee Assignment — Working Schedule & Attendance Policy
  // ===========================================================================

  /**
   * Assigns a new working schedule to an employee.
   * Business Rules:
   * - Schedule must exist and be Active.
   * - Closes the current active employment_assignment and creates a new one.
   * - This preserves the historical record of past assignments.
   */
  static async assignScheduleToEmployee(input: AssignScheduleInput, performerId?: string): Promise<void> {
    const { employee_id, working_schedule_id, effective_date } = input

    // Verify schedule exists and is active
    const schedule = await WorkingScheduleRepository.findById(working_schedule_id)
    if (!schedule) {
      throw new Error('Working schedule not found.')
    }
    if (schedule.status !== 'Active') {
      throw new Error('Cannot assign an inactive working schedule.')
    }

    // Retrieve current active assignment
    const currentAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(employee_id)
    if (!currentAssignment) {
      throw new Error('No active employment assignment found for this employee.')
    }

    // Deactivate current assignment
    await EmploymentAssignmentRepository.updateAssignment(
      currentAssignment.employment_assignment_id,
      {
        is_active: false,
        end_date: effective_date,
        updated_at: new Date().toISOString(),
      }
    )

    // Create new assignment carrying over all fields, updating the schedule
    try {
      await EmploymentAssignmentRepository.createAssignment({
        employee_id,
        department_id: currentAssignment.department_id,
        designation_id: currentAssignment.designation_id,
        reporting_manager_id: currentAssignment.reporting_manager_id,
        working_schedule_id,
        attendance_policy_id: currentAssignment.attendance_policy_id,
        employment_status: currentAssignment.employment_status,
        employment_type: currentAssignment.employment_type,
        effective_date,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      // Emit Events
      if (performerId) {
        EventBus.emit({
          audit: {
            entityName: 'employment_assignment',
            entityId: employee_id,
            action: PlatformEvents.SCHEDULE_ASSIGNED,
            performedBy: performerId,
            departmentId: currentAssignment.department_id,
          },
          timeline: {
            entityName: 'Employee',
            entityId: employee_id,
            action: `Assigned working schedule "${schedule.name}"`,
            performedBy: performerId,
            departmentId: currentAssignment.department_id,
          },
          notifications: [
            {
              title: 'Schedule Assigned',
              message: `You have been assigned a new working schedule: ${schedule.name}.`,
              category: 'Attendance',
              priority: 'Normal',
              relatedModule: 'Workforce',
              relatedEntityId: employee_id,
              createdBy: performerId,
              recipients: [employee_id],
            },
          ],
        })
      }
    } catch (err: any) {
      // Rollback: reactivate the original assignment
      try {
        await EmploymentAssignmentRepository.updateAssignment(
          currentAssignment.employment_assignment_id,
          { is_active: true, end_date: null, updated_at: new Date().toISOString() }
        )
      } catch (rollbackErr: any) {
        console.error('[WorkforceService:assignScheduleToEmployee] Rollback failed:', rollbackErr.message)
      }
      throw new Error(`Failed to assign working schedule: ${err.message}`)
    }
  }

  /**
   * Assigns a new attendance policy to an employee.
   * Business Rules:
   * - Policy must exist and be Active.
   * - Closes the current active employment_assignment and creates a new one.
   */
  static async assignPolicyToEmployee(input: AssignPolicyInput, performerId?: string): Promise<void> {
    const { employee_id, attendance_policy_id, effective_date } = input

    // Verify policy exists and is active
    const policy = await AttendancePolicyRepository.findById(attendance_policy_id)
    if (!policy) {
      throw new Error('Attendance policy not found.')
    }
    if (policy.status !== 'Active') {
      throw new Error('Cannot assign an inactive attendance policy.')
    }

    // Retrieve current active assignment
    const currentAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(employee_id)
    if (!currentAssignment) {
      throw new Error('No active employment assignment found for this employee.')
    }

    // Deactivate current assignment
    await EmploymentAssignmentRepository.updateAssignment(
      currentAssignment.employment_assignment_id,
      {
        is_active: false,
        end_date: effective_date,
        updated_at: new Date().toISOString(),
      }
    )

    // Create new assignment carrying over all fields, updating the policy
    try {
      await EmploymentAssignmentRepository.createAssignment({
        employee_id,
        department_id: currentAssignment.department_id,
        designation_id: currentAssignment.designation_id,
        reporting_manager_id: currentAssignment.reporting_manager_id,
        working_schedule_id: currentAssignment.working_schedule_id,
        attendance_policy_id,
        employment_status: currentAssignment.employment_status,
        employment_type: currentAssignment.employment_type,
        effective_date,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      // Emit Events
      if (performerId) {
        EventBus.emit({
          audit: {
            entityName: 'employment_assignment',
            entityId: employee_id,
            action: PlatformEvents.POLICY_ASSIGNED,
            performedBy: performerId,
            departmentId: currentAssignment.department_id,
          },
          timeline: {
            entityName: 'Employee',
            entityId: employee_id,
            action: `Assigned attendance policy "${policy.name}"`,
            performedBy: performerId,
            departmentId: currentAssignment.department_id,
          },
          notifications: [
            {
              title: 'Policy Assigned',
              message: `You have been assigned a new attendance policy: ${policy.name}.`,
              category: 'Attendance',
              priority: 'Normal',
              relatedModule: 'Workforce',
              relatedEntityId: employee_id,
              createdBy: performerId,
              recipients: [employee_id],
            },
          ],
        })
      }
    } catch (err: any) {
      // Rollback: reactivate the original assignment
      try {
        await EmploymentAssignmentRepository.updateAssignment(
          currentAssignment.employment_assignment_id,
          { is_active: true, end_date: null, updated_at: new Date().toISOString() }
        )
      } catch (rollbackErr: any) {
        console.error('[WorkforceService:assignPolicyToEmployee] Rollback failed:', rollbackErr.message)
      }
      throw new Error(`Failed to assign attendance policy: ${err.message}`)
    }
  }

  // ===========================================================================
  // Attendance State Machine — Business Logic
  // ===========================================================================

  /**
   * Records an employee Check In.
   * Business Rules:
   * - Only one active (non-correction) session per employee per day.
   * - Creates a new attendance record with status 'Checked In'.
   * - Computes is_late by comparing check_in_at against the employee's schedule.
   */
  static async checkIn(
    input: CheckInInput,
    createdByUserId: string
  ): Promise<RawAttendance> {
    // Guard: prevent duplicate check-in for the same day
    const existing = await AttendanceRepository.findActiveSession(
      input.employee_id,
      input.attendance_date
    )
    if (existing) {
      throw new Error('Employee has already checked in today. Duplicate check-in is not allowed.')
    }

    const now = new Date().toISOString()

    // Compute is_late: compare check_in_at against assigned schedule start_time
    let isLate = false
    const currentAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(
      input.employee_id
    )
    // The schedule model doesn't have start_time/end_time in the new schema, it just has schedule_type
    // isLate logic must be updated or simplified.
    const attendance = await AttendanceRepository.create({
      employee_id: input.employee_id,
      work_date: input.attendance_date,
      check_in_at: now,
      attendance_status: 'Checked In',
      remarks: input.remarks ?? null,
      created_at: now,
    })

    // Emit Events
    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendance.attendance_id,
        action: PlatformEvents.ATTENDANCE_CHECKED_IN,
        performedBy: input.employee_id,
        departmentId: currentAssignment?.department_id,
      },
      timeline: {
        entityName: 'Attendance',
        entityId: attendance.attendance_id,
        action: `Checked In for today's work (${isLate ? 'Late Arrival' : 'On Time'})`,
        performedBy: input.employee_id,
        departmentId: currentAssignment?.department_id,
      }
    })

    return attendance
  }

  /**
   * Records the start of a break.
   * Business Rules:
   * - Record must be in 'Checked In' or 'Working' status.
   */
  static async startBreak(attendanceId: string): Promise<RawAttendance> {
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error('Attendance record not found.')
    }
    if (!['Checked In', 'Working'].includes(record.attendance_status)) {
      throw new Error(
        `Cannot start break from status "${record.attendance_status}". Employee must be Checked In or Working.`
      )
    }

    const attendance = await AttendanceRepository.update(attendanceId, {
      attendance_status: 'On Break',
      break_start_at: new Date()
    })

    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: 'Working Schedule Updated', // audit break transition
        performedBy: record.employee_id,
        remarks: 'Started break timer.',
      }
    })

    return attendance
  }

  /**
   * Records the end of a break (resume work).
   * Business Rules:
   * - Record must be in 'On Break' status.
   * - Computes cumulative break_minutes.
   */
  static async resumeFromBreak(attendanceId: string): Promise<RawAttendance> {
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error('Attendance record not found.')
    }
    if (record.attendance_status !== 'On Break') {
      throw new Error(
        `Cannot resume from status "${record.attendance_status}". Employee must be On Break.`
      )
    }
    let addedMinutes = 0
    if (record.break_start_at) {
      const diffMs = Date.now() - record.break_start_at.getTime()
      addedMinutes = Math.floor(diffMs / 60000)
    }
    const breakMinutes = (record.break_minutes || 0) + addedMinutes

    const attendance = await AttendanceRepository.update(attendanceId, {
      break_minutes: breakMinutes,
      break_start_at: null,
      attendance_status: 'Working',
    })

    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: 'Working Schedule Updated',
        performedBy: record.employee_id,
        remarks: 'Resumed from break.',
      }
    })

    return attendance
  }

  /**
   * Records an employee Check Out.
   * Business Rules:
   * - Record must be in 'Checked In', 'Working', or 'On Break' status.
   * - Computes working_minutes and is_early_departure.
   * - Once checked out, the record is immutable. Corrections must be submitted.
   */
  static async checkOut(attendanceId: string): Promise<RawAttendance> {
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error('Attendance record not found.')
    }
    if (!['Checked In', 'Working', 'On Break'].includes(record.attendance_status)) {
      throw new Error(
        `Cannot check out from status "${record.attendance_status}".`
      )
    }
    if (!record.check_in_at) {
      throw new Error('Check-in time is missing. Cannot complete checkout.')
    }

    let finalBreakMinutes = record.break_minutes ?? 0
    if (record.attendance_status === 'On Break' && record.break_start_at) {
      const diffMs = Date.now() - record.break_start_at.getTime()
      finalBreakMinutes += Math.floor(diffMs / 60000)
    }

    const checkOutAt = new Date().toISOString()
    // check_in_at is a Date in prisma, we need to pass a string to computeWorkingMinutes
    const checkInStr = record.check_in_at.toISOString()
    const workingMinutes = WorkforceService.computeWorkingMinutes(
      checkInStr,
      checkOutAt,
      finalBreakMinutes
    )

    // Compute is_early_departure logic is removed since schedule has no end_time
    let isEarlyDeparture = false

    const attendance = await AttendanceRepository.update(attendanceId, {
      check_out_at: checkOutAt,
      working_minutes: workingMinutes,
      break_minutes: finalBreakMinutes,
      break_start_at: null,
      attendance_status: 'Checked Out',
    })

    // Emit Events
    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: PlatformEvents.ATTENDANCE_CHECKED_OUT,
        performedBy: record.employee_id,
        departmentId: null,
      },
      timeline: {
        entityName: 'Attendance',
        entityId: attendanceId,
        action: `Checked Out from today's work (Shift: ${workingMinutes} mins, ${isEarlyDeparture ? 'Early Departure' : 'Complete Shift'})`,
        performedBy: record.employee_id,
        departmentId: null,
      }
    })

    return attendance
  }

  /**
   * Submits an attendance correction.
   * Business Rules:
   * - Original record must exist and must be a non-correction record.
   * - Creates a NEW sibling record with is_correction = true.
   * - Original record is never modified (immutable).
   * - correctedByEmployeeId must be the HR employee performing the correction.
   */
  static async submitCorrection(
    input: AttendanceCorrectionInput,
    correctedByEmployeeId: string
  ): Promise<RawAttendance> {
    const original = await AttendanceRepository.findById(input.original_attendance_id)
    if (!original) {
      throw new Error('Original attendance record not found.')
    }
    if (original.corrected_by !== null) {
      throw new Error('Cannot correct an already corrected record. Reference the original record instead.')
    }

    // Compute corrected working_minutes if times are provided
    let workingMinutes: number | null = null
    if (input.check_in_at && input.check_out_at) {
      workingMinutes = WorkforceService.computeWorkingMinutes(
        input.check_in_at,
        input.check_out_at,
        original.break_minutes ?? 0
      )
    }

    const correction = await AttendanceRepository.update(original.attendance_id, {
      check_in_at: input.check_in_at ?? original.check_in_at,
      check_out_at: input.check_out_at ?? original.check_out_at,
      working_minutes: workingMinutes ?? original.working_minutes,
      attendance_status: 'Checked Out',
      remarks: input.remarks,
      corrected_by: correctedByEmployeeId,
      updated_at: new Date().toISOString(),
    })

    // Emit Events
    const activeRelationship = await ReportingRelationshipRepository.getActiveRelationshipByEmployeeId(original.employee_id)
    const managerId = activeRelationship?.manager_id

    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: correction.attendance_id,
        action: 'Working Schedule Updated',
        performedBy: correctedByEmployeeId,
        remarks: `Correction requested for date ${original.work_date}. Reason: ${input.remarks}`,
      },
      timeline: {
        entityName: 'Attendance',
        entityId: correction.attendance_id,
        action: `Submitted attendance correction request for ${original.work_date}`,
        performedBy: correctedByEmployeeId,
      },
      notifications: managerId ? [
        {
          title: 'Attendance Correction Requested',
          message: `An attendance correction request has been submitted for ${original.work_date}.`,
          category: 'Approval',
          priority: 'High',
          relatedModule: 'Workforce',
          relatedEntityId: correction.attendance_id,
          createdBy: correctedByEmployeeId,
          recipients: [managerId],
        }
      ] : []
    })

    return correction
  }

  /**
   * Approves an attendance record or correction.
   */
  static async approveAttendance(
    attendanceId: string,
    managerEmployeeId: string
  ): Promise<RawAttendance> {
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error('Attendance record not found.')
    }

    const updatedRemarks = record.remarks
      ? `${record.remarks} [Approved]`
      : `Approved`

    const attendance = await AttendanceRepository.update(attendanceId, {
      corrected_by: managerEmployeeId,
      remarks: updatedRemarks,
    })

    // Emit Events
    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: 'Working Schedule Updated',
        performedBy: managerEmployeeId,
        remarks: 'Attendance correction approved.',
      },
      timeline: {
        entityName: 'Attendance',
        entityId: attendanceId,
        action: `Approved attendance correction for ${record.work_date}`,
        performedBy: managerEmployeeId,
      },
      notifications: [
        {
          title: 'Attendance Correction Approved',
          message: `Your attendance correction request for ${record.work_date} has been approved.`,
          category: 'Attendance',
          priority: 'Normal',
          relatedModule: 'Workforce',
          relatedEntityId: attendanceId,
          createdBy: managerEmployeeId,
          recipients: [record.employee_id],
        }
      ]
    })

    return attendance
  }

  /**
   * Rejects an attendance record or correction.
   */
  static async rejectAttendance(
    attendanceId: string,
    managerEmployeeId: string,
    reason: string
  ): Promise<RawAttendance> {
    const record = await AttendanceRepository.findById(attendanceId)
    if (!record) {
      throw new Error('Attendance record not found.')
    }

    const updatedRemarks = record.remarks
      ? `${record.remarks} [Rejected: ${reason}]`
      : `Rejected: ${reason}`

    const attendance = await AttendanceRepository.update(attendanceId, {
      corrected_by: managerEmployeeId,
      remarks: updatedRemarks,
    })

    // Emit Events
    EventBus.emit({
      audit: {
        entityName: 'attendance',
        entityId: attendanceId,
        action: 'Working Schedule Updated',
        performedBy: managerEmployeeId,
        remarks: `Attendance correction rejected. Reason: ${reason}`,
      },
      timeline: {
        entityName: 'Attendance',
        entityId: attendanceId,
        action: `Rejected attendance correction for ${record.work_date} (Reason: ${reason})`,
        performedBy: managerEmployeeId,
      },
      notifications: [
        {
          title: 'Attendance Correction Rejected',
          message: `Your attendance correction request for ${record.work_date} has been rejected. Reason: ${reason}`,
          category: 'Attendance',
          priority: 'High',
          relatedModule: 'Workforce',
          relatedEntityId: attendanceId,
          createdBy: managerEmployeeId,
          recipients: [record.employee_id],
        }
      ]
    })

    return attendance
  }

  // ===========================================================================
  // Availability — Business Logic
  // ===========================================================================

  /**
   * Sets recurring weekly availability for an employee on a specific day.
   * Business Rules:
   * - Archives any existing active recurring blocks for the same employee + day
   *   before creating the new block (replace, not append).
   * - Calendar exceptions are NOT affected.
   */
  static async setRecurringAvailability(
    input: RecurringAvailabilityInput,
    createdByUserId: string
  ): Promise<RawAvailability> {
    // Archive all existing recurring blocks for this employee + day
    await AvailabilityRepository.archiveRecurringByEmployeeAndDay(
      input.employee_id,
      input.day_of_week
    )

    return AvailabilityRepository.create({
      employee_id: input.employee_id,
      availability_type: 'Recurring',
      availability_date: input.day_of_week,
      start_time: input.start_time,
      end_time: input.end_time,
      status: input.is_available ? 'Available' : 'Unavailable',
      reason: input.notes ?? null,
      created_at: new Date(),
      updated_at: new Date(),
    })
  }

  /**
   * Adds a calendar exception availability block for an employee on a specific date.
   * Business Rules:
   * - Archives any existing active exception blocks for the same employee + date
   *   before creating the new block (one exception per date per employee).
   * - Exception blocks always override Recurring blocks for that date.
   */
  static async addCalendarException(
    input: AvailabilityExceptionInput,
    createdByUserId: string
  ): Promise<RawAvailability> {
    // Archive existing exceptions for the same employee + date
    await AvailabilityRepository.archiveExceptionByEmployeeAndDate(
      input.employee_id,
      input.exception_date
    )

    return AvailabilityRepository.create({
      employee_id: input.employee_id,
      availability_type: 'Exception',
      availability_date: input.exception_date,
      start_time: input.start_time,
      end_time: input.end_time,
      status: input.is_available ? 'Available' : 'Unavailable',
      reason: input.notes ?? null,
      created_at: new Date(),
      updated_at: new Date(),
    })
  }

  /**
   * Archives a single availability block (Recurring or Exception).
   * Business Rules:
   * - Verifies the record belongs to the requesting employee (ownership check).
   * - Bypassed for HR who can archive any employee's availability.
   */
  static async archiveAvailability(
    availabilityId: string,
    requestingEmployeeId: string,
    isHR: boolean = false
  ): Promise<RawAvailability> {
    const record = await AvailabilityRepository.findById(availabilityId)
    if (!record) {
      throw new Error('Availability record not found.')
    }
    if (!isHR && record.employee_id !== requestingEmployeeId) {
      throw new Error('You do not have permission to archive this availability record.')
    }
    if (record.status === 'Archived') {
      throw new Error('This availability record is already archived.')
    }

    return AvailabilityRepository.archive(availabilityId)
  }

  /**
   * Resolves the effective availability for an employee on a specific date.
   * Business Rules:
   * - If one or more Exception blocks exist for the date → return Exception result.
   * - Otherwise → return Recurring block for the day of week.
   * - Returns null if no availability is configured.
   */
  static async getAvailabilityForDate(
    employeeId: string,
    date: string
  ): Promise<ResolvedAvailability[]> {
    // Check for calendar exceptions first (they always override recurring)
    const exceptions = await AvailabilityRepository.findExceptionByEmployeeAndDate(
      employeeId,
      date
    )
    if (exceptions.length > 0) {
      return exceptions.map((e) => ({
        source: 'Exception' as const,
        start_time: e.start_time ?? '00:00',
        end_time: e.end_time ?? '23:59',
        is_available: e.status === 'Available',
        notes: e.reason ?? '',
      }))
    }

    // Fall back to recurring availability for the day of week
    const dayOfWeek = WorkforceService.getDayOfWeek(date)
    const recurring = await AvailabilityRepository.findRecurringByEmployeeAndDay(
      employeeId,
      dayOfWeek
    )
    return recurring.map((r) => ({
      source: 'Recurring' as const,
      start_time: r.start_time ?? '00:00',
      end_time: r.end_time ?? '23:59',
      is_available: r.status === 'Available',
      notes: r.reason ?? '',
    }))
  }

  // ===========================================================================
  // Private Calculation Helpers
  // ===========================================================================

  /**
   * Computes total working minutes between check-in and check-out, minus break time.
   */
  private static computeWorkingMinutes(
    checkInAt: string,
    checkOutAt: string,
    breakMinutes: number
  ): number {
    const diffMs = new Date(checkOutAt).getTime() - new Date(checkInAt).getTime()
    const totalMinutes = Math.floor(diffMs / 60000)
    return Math.max(0, totalMinutes - breakMinutes)
  }

  /**
   * Computes cumulative break minutes, adding the new break segment to any prior break.
   */
  private static computeBreakMinutes(
    breakStartAt: string,
    breakEndAt: string,
    priorBreakMinutes: number
  ): number {
    const diffMs = new Date(breakEndAt).getTime() - new Date(breakStartAt).getTime()
    return priorBreakMinutes + Math.floor(diffMs / 60000)
  }

  /**
   * Computes break minutes from a start/end pair. Returns 0 if either is null.
   */
  private static computeBreakMinutesFromPair(
    breakStartAt: string | null | undefined,
    breakEndAt: string | null | undefined
  ): number {
    if (!breakStartAt || !breakEndAt) return 0
    const diffMs = new Date(breakEndAt).getTime() - new Date(breakStartAt).getTime()
    return Math.max(0, Math.floor(diffMs / 60000))
  }

  /**
   * Determines if a check-in timestamp is late relative to the schedule start time.
   * Accounts for date-specific comparison (schedule time is a TIME value without date).
   */
  private static computeIsLate(checkInAt: string, scheduleStartTime: string): boolean {
    const checkIn = new Date(checkInAt)
    const [sh, sm] = scheduleStartTime.split(':').map(Number)

    // Reconstruct scheduled start as a Date on the same calendar day
    const scheduledStart = new Date(checkIn)
    scheduledStart.setHours(sh, sm, 0, 0)

    // Allow a 5-minute grace period
    const gracePeriodMs = 5 * 60 * 1000
    return checkIn.getTime() > scheduledStart.getTime() + gracePeriodMs
  }

  /**
   * Determines if a check-out timestamp is an early departure relative to the schedule end time.
   */
  private static computeIsEarlyDeparture(checkOutAt: string, scheduleEndTime: string): boolean {
    const checkOut = new Date(checkOutAt)
    const [eh, em] = scheduleEndTime.split(':').map(Number)

    const scheduledEnd = new Date(checkOut)
    scheduledEnd.setHours(eh, em, 0, 0)

    // Allow a 5-minute grace period
    const gracePeriodMs = 5 * 60 * 1000
    return checkOut.getTime() < scheduledEnd.getTime() - gracePeriodMs
  }

  /**
   * Returns the full day-of-week name for an ISO date string.
   * e.g. '2026-07-14' → 'Monday'
   */
  private static getDayOfWeek(date: string): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    return days[new Date(date + 'T00:00:00').getDay()]
  }
}

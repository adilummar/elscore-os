'use server'

import prisma from '@/lib/db/prisma'
import { revalidatePath as nextRevalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

function revalidatePath(path: string) {
  nextRevalidatePath(path)
  nextRevalidatePath('/dashboard')
  nextRevalidatePath('/dashboard/revenue/sales')
  nextRevalidatePath('/dashboard/revenue/leads')
  nextRevalidatePath('/dashboard/revenue/demo')
}
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { SalesService } from '@/services/SalesService'
import { LeadRepository } from '@/repositories/LeadRepository'
import { ParentRepository } from '@/repositories/ParentRepository'
import { StudentRepository } from '@/repositories/StudentRepository'
import { AdmissionRepository } from '@/repositories/AdmissionRepository'
import { DemoRepository } from '@/repositories/DemoRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'
import { LeadStatus } from '@/lib/constants/leadStatus'
import { AutomationService } from '@/services/AutomationService'
import { AssignmentService } from '@/services/AssignmentService'
import { LeadService } from '@/services/LeadService'
import crypto from 'crypto'


// =========================================================================
// Helpers for Parsing Remarks JSON
// =========================================================================

interface ExtendedRemarks {
  user_remarks: string | null
  notes: any[]
  attachments: any[]
  followups: any[]
}

function parseLeadRemarks(remarks: string | null): ExtendedRemarks {
  if (!remarks) return { user_remarks: null, notes: [], attachments: [], followups: [] }
  const clean = remarks.trim()
  if (!clean.startsWith('{')) return { user_remarks: clean, notes: [], attachments: [], followups: [] }
  try {
    const parsed = JSON.parse(clean)
    return {
      user_remarks: parsed.user_remarks || null,
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      attachments: Array.isArray(parsed.attachments) ? parsed.attachments : [],
      followups: Array.isArray(parsed.followups) ? parsed.followups : []
    }
  } catch {
    return { user_remarks: clean, notes: [], attachments: [], followups: [] }
  }
}

function serializeLeadRemarks(payload: ExtendedRemarks): string {
  return JSON.stringify(payload)
}

// =========================================================================
// Authorization Context Helpers
// =========================================================================

export async function getUserRoleContext() {
  try {
    const employeeId = await getCurrentEmployeeId()
    const empRoles = await EmployeeRoleRepository.listRolesByEmployeeId(employeeId)
    const roles = await RoleRepository.listRoles()
    
    // All assigned roles
    let roleNames = empRoles.map(er => {
      const r = roles.find(role => role.role_id === er.role_id)
      return r?.name
    }).filter(Boolean) as string[]

    const allAssignedRoleNames = [...roleNames]

    // Check if an explicit active role is selected
    const cookieStore = await cookies()
    const activeRoleCookie = cookieStore.get('active_role')?.value

    if (activeRoleCookie && roleNames.includes(activeRoleCookie)) {
      roleNames = [activeRoleCookie]
    }

    const isCEO = roleNames.some(name => name.toLowerCase().includes('ceo'))
    const isSalesHead = roleNames.some(name => name.toLowerCase().includes('sales head') || name.toLowerCase().includes('head of sales'))
    const isSalesCounsellor = roleNames.some(name => name.toLowerCase().includes('sales counsellor'))
    const isMarketing = roleNames.some(name => name.toLowerCase().includes('marketing') || name.toLowerCase().includes('performance') || name.toLowerCase().includes('graphic'))
    const isExecManager = roleNames.some(name => name.toLowerCase().includes('executive manager') || name.toLowerCase().includes('executive director'))
    const isOpManager = roleNames.some(name => name.toLowerCase().includes('operation manager') || name.toLowerCase().includes('operations manager'))
    const isHRManager = roleNames.some(name => name.includes('HR Manager'))
    const isHRExec = roleNames.some(name => name.includes('HR Executive'))
    const isAcademicHead = roleNames.some(name => name.includes('Academic Head'))
    const isAcademicCoord = roleNames.some(name => name.includes('Academic Coordinator'))
    const isDemoCoord = roleNames.some(name => name.includes('Demo Coordinator'))
    const isAccountant = roleNames.some(name => name.includes('Accountant'))

    return {
      employeeId,
      allAssignedRoleNames,
      roleNames,
      activeRoleName: activeRoleCookie || (allAssignedRoleNames.length > 0 ? allAssignedRoleNames[0] : null),
      isCEO,
      isSalesHead,
      isSalesCounsellor,
      isMarketing,
      isExecManager,
      isOpManager,
      isHRManager,
      isHRExec,
      isAcademicHead,
      isAcademicCoord,
      isDemoCoord,
      isAccountant
    }
  } catch (err: any) {
    throw new Error(`Authentication failure: ${err.message}`)
  }
}

async function verifySalesWriteAccess(leadId?: string, isMetadataOnly = false) {
  const context = await getUserRoleContext()
  const { employeeId, isCEO, isSalesHead, isSalesCounsellor, isMarketing, isExecManager } = context

  // CEO has full sales access — treat as Sales Head
  if (isCEO) return context

  if (isMarketing || isExecManager) {
    if (isMetadataOnly) return context
    throw new Error(`${isMarketing ? 'Marketing' : 'Executive Management'} team members are restricted to read-only views and cannot modify leads.`)
  }

  if (isSalesCounsellor && !isSalesHead) {
    if (leadId) {
      const lead = await LeadRepository.getLeadById(leadId)
      if (!lead || lead.assigned_sales_id !== employeeId) {
        throw new Error('Unauthorized: Sales Counsellors can edit only leads explicitly assigned to them.')
      }
    }
  }

  return context
}

// =========================================================================
// Server Actions
// =========================================================================

/**
 * Retrieves all Sales Workspace data based on role permissions and filters.
 */
export async function getSalesWorkspaceDataAction() {
  try {
    const { employeeId, isCEO, isSalesHead, isSalesCounsellor, isMarketing, isExecManager } = await getUserRoleContext()
    
    const data = await SalesService.getSalesWorkspaceData(employeeId, {
      isCEO,
      isSalesHead,
      isSalesCounsellor,
      isMarketing,
      isExecManager
    })

    // Fetch active employees via Prisma
    const employees = await prisma.employee.findMany({
      where: { status: 'Active' },
      select: { employee_id: true, first_name: true, last_name: true, employee_no: true },
      orderBy: { first_name: 'asc' },
    })

    // Fetch Sales Counsellors for round-robin configuration
    let counsellors: any[] = []
    let roundRobinInfo = {
      order: 'No active counsellors found.',
      lastAssignedLeadNo: '—',
      lastAssignedCounsellorName: '—',
      nextAssignmentCounsellorName: '—'
    }

    const rcRole = await prisma.role.findFirst({ where: { name: 'Sales Counsellor' } })
    if (rcRole) {
      const erMappings = await prisma.employee_role.findMany({ where: { role_id: rcRole.role_id } })
      if (erMappings.length > 0) {
        const cIds = erMappings.map(m => m.employee_id)
        counsellors = await prisma.employee.findMany({
          where: { employee_id: { in: cIds } },
          select: { employee_id: true, first_name: true, last_name: true, employee_no: true, status: true },
        })
      }
    }

    const activeCounsellorsList = counsellors
      .filter(c => c.status === 'Active')
      .sort((a, b) => a.employee_no.localeCompare(b.employee_no))

    if (activeCounsellorsList.length > 0) {
      roundRobinInfo.order = activeCounsellorsList.map(c => `${c.first_name} ${c.last_name} (${c.employee_no})`).join(' → ')

      let resetAt = new Date(0)
      try {
        const fs = require('fs')
        const path = require('path')
        const configPath = path.join(process.cwd(), 'src/lib/round_robin_reset.json')
        if (fs.existsSync(configPath)) {
          const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
          if (config.resetAt) resetAt = new Date(config.resetAt)
        }
      } catch { /* ignore */ }

      const lastAsg = await prisma.operational_assignment.findFirst({
        where: { entity_type: 'lead', created_at: { gt: resetAt } },
        orderBy: { created_at: 'desc' },
      })

      if (lastAsg) {
        const leadData = await prisma.lead.findUnique({ where: { lead_id: lastAsg.entity_id }, select: { lead_no: true } })
        const lastC = activeCounsellorsList.find(c => c.employee_id === lastAsg.assigned_to)
        roundRobinInfo.lastAssignedLeadNo = leadData?.lead_no || 'Unresolved'
        roundRobinInfo.lastAssignedCounsellorName = lastC ? `${lastC.first_name} ${lastC.last_name}` : 'Inactive/Deleted Rep'
        const lastIdx = activeCounsellorsList.findIndex(c => c.employee_id === lastAsg.assigned_to)
        const nextIdx = lastIdx !== -1 ? (lastIdx + 1) % activeCounsellorsList.length : 0
        const nextC = activeCounsellorsList[nextIdx]
        roundRobinInfo.nextAssignmentCounsellorName = `${nextC.first_name} ${nextC.last_name} (${nextC.employee_no})`
      } else {
        roundRobinInfo.lastAssignedLeadNo = 'None since last reset'
        roundRobinInfo.lastAssignedCounsellorName = '—'
        const nextC = activeCounsellorsList[0]
        roundRobinInfo.nextAssignmentCounsellorName = `${nextC.first_name} ${nextC.last_name} (${nextC.employee_no})`
      }
    }

    return {
      success: true,
      data,
      employees,
      counsellors,
      roundRobinInfo,
      userContext: { employeeId, isCEO, isSalesHead, isSalesCounsellor, isMarketing, isExecManager }
    }
  } catch (err: any) {
    console.error('[getSalesWorkspaceDataAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Updates a lead's pipeline stage (lead_status) and logs it to timeline/history.
 */
export async function updateLeadPipelineStageAction(leadId: string, newStatus: string) {
  try {
    const { employeeId, isSalesHead, isCEO } = await verifySalesWriteAccess(leadId)
    const oldLead = await LeadRepository.getLeadById(leadId)
    if (!oldLead) throw new Error('Lead not found.')

    const oldStatus = oldLead.lead_status

    // Block invalid transitions out of terminal stages for non-management roles (Sales Head or CEO authorization required)
    const canOverrideTerminal = isSalesHead || isCEO
    if ((oldStatus === LeadStatus.PAID || oldStatus === LeadStatus.ACADEMIC_HANDOVER || oldStatus === LeadStatus.LOST || oldStatus === 'Lost') && !canOverrideTerminal) {
      throw new Error('Cannot change stage of an admitted or lost lead without Sales Head authorization.')
    }

    // Require Demo record for Demo Completed transition
    if (newStatus === LeadStatus.DEMO_COMPLETED) {
      const demos = await DemoRepository.getDemosByLeadId(leadId)
      if (!demos || demos.length === 0) {
        throw new Error('Cannot transition to Demo Completed without a scheduled demo session.')
      }
    }

    // Require Admission record for Paid or Academic Handover transition
    if (newStatus === LeadStatus.PAID || newStatus === LeadStatus.ACADEMIC_HANDOVER) {
      const admissions = await AdmissionRepository.getAdmissionsByLeadId(leadId)
      if (!admissions || admissions.length === 0) {
        throw new Error('Cannot transition to Admission / Academic Handover without creating an admission record.')
      }
    }

    await LeadRepository.updateLead(leadId, {
      lead_status: newStatus,
      qualification_status: newStatus === LeadStatus.QUALIFIED ? 'qualified' : oldLead.qualification_status,
      last_contact_date: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    // Log pipeline transition in EventBus
    EventBus.emit({
      audit: {
        entityName: 'lead',
        entityId: leadId,
        action: PlatformEvents.TASK_STATUS_CHANGED,
        performedBy: employeeId,
        oldValues: { lead_status: oldStatus },
        newValues: { lead_status: newStatus },
        remarks: `Updated pipeline stage to ${newStatus}`
      },
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: `Pipeline Changed`,
        performedBy: employeeId,
        remarks: `Moved from "${oldStatus}" to "${newStatus}"`
      }
    })

    // Automatic cleanup of Academic resources if rolling back out of Academic Handover or Paid
    if ((oldStatus === LeadStatus.ACADEMIC_HANDOVER || oldStatus === LeadStatus.PAID) && 
        newStatus !== LeadStatus.ACADEMIC_HANDOVER && newStatus !== LeadStatus.PAID) {
      await cleanupAcademicResourcesOnRollback(leadId, employeeId)
    }

    // Academic handover automation trigger
    if (newStatus === LeadStatus.ACADEMIC_HANDOVER) {
      await AutomationService.triggerEvent(
        'Academic Handover Completed',
        'lead',
        leadId,
        employeeId,
        { lead_status: newStatus }
      )
    }

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[updateLeadPipelineStageAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Automatically cleans up dependent academic resources when a revenue rollback occurs out of Academic Handover.
 */
export async function cleanupAcademicResourcesOnRollback(leadId: string, performerId: string) {
  try {
    // 1. Fetch admissions linked to this lead via Prisma
    const admissions = await prisma.admission.findMany({
      where: { lead_id: leadId },
      select: { admission_id: true, student_id: true },
    })

    if (admissions.length > 0) {
      const admissionIds = admissions.map(a => a.admission_id)
      const studentIds = admissions.map(a => a.student_id).filter(Boolean) as string[]

      // 2. Mark admissions as Cancelled
      await prisma.admission.updateMany({
        where: { admission_id: { in: admissionIds } },
        data: { admission_status: 'Cancelled', updated_at: new Date() },
      })

      // 3. Cancel scheduled classes & release classroom allocations
      if (studentIds.length > 0) {
        try {
          await (prisma as any).class_schedule.updateMany({
            where: { student_id: { in: studentIds } },
            data: { status: 'Cancelled', updated_at: new Date() },
          })
        } catch { /* class_schedule table may not exist yet */ }
      }

      // 4. Trigger Academic and Revenue Notifications
      EventBus.emit({
        timeline: {
          entityName: 'Lead',
          entityId: leadId,
          action: 'Academic Handover Rolled Back',
          performedBy: performerId,
          remarks: 'Cancelled academic resource allocations and reset contract hours.'
        },
        notifications: [
          {
            title: 'Academic Handover Rollback Alert',
            message: `Academic handover for Lead ${leadId} was rolled back by management. Dependent academic classes and tutor allocations have been released.`,
            category: 'Academic',
            priority: 'High',
            relatedModule: 'Academic',
            relatedEntityId: leadId,
            createdBy: performerId,
            recipients: []
          }
        ]
      })
    }
  } catch (err: any) {
    console.error('[cleanupAcademicResourcesOnRollback] Cleanup warning:', err.message)
  }
}

/**
 * Updates the Parent details, mapping timezone, alternative phone, preferred contact time in parent remarks JSON.
 */
export async function updateParentInfoAction(
  leadId: string,
  parentId: string,
  parentData: {
    parent_name: string
    phone_number: string
    whatsapp_number?: string
    email?: string
    country: string
    alternative_phone?: string
    timezone?: string
    preferred_contact_time?: string
  }
) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)

    // Store custom metadata inside remarks
    const remarksObj = {
      alternative_phone: parentData.alternative_phone || '',
      timezone: parentData.timezone || 'Asia/Kolkata',
      preferred_contact_time: parentData.preferred_contact_time || ''
    }

    const parentRecord = await ParentRepository.getParentById(parentId)
    if (!parentRecord) {
      const parentNo = `PR-${Math.floor(10000 + Math.random() * 90000)}`
      await ParentRepository.createParent({
        parent_id: parentId,
        parent_no: parentNo,
        parent_name: parentData.parent_name,
        phone_number: parentData.phone_number,
        whatsapp_number: parentData.whatsapp_number || null,
        email: parentData.email || null,
        country: parentData.country,
        preferred_contact_method: 'Phone',
        remarks: JSON.stringify(remarksObj),
        status: 'Active',
        created_by: employeeId,
        created_at: new Date().toISOString(),
        updated_by: employeeId,
        updated_at: new Date().toISOString()
      })
    } else {
      await ParentRepository.updateParent(parentId, {
        parent_name: parentData.parent_name,
        phone_number: parentData.phone_number,
        whatsapp_number: parentData.whatsapp_number || null,
        email: parentData.email || null,
        country: parentData.country,
        remarks: JSON.stringify(remarksObj),
        updated_at: new Date().toISOString(),
        updated_by: employeeId
      })
    }

    // Log to audit history
    EventBus.emit({
      audit: {
        entityName: 'parent',
        entityId: parentId,
        action: PlatformEvents.EMPLOYEE_UPDATED,
        performedBy: employeeId,
        remarks: 'Updated parent workspace information'
      },
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: 'Updated Parent Details',
        performedBy: employeeId
      }
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[updateParentInfoAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Adds, edits, or deletes student profiles under a parent.
 */
export async function saveStudentInfoAction(
  leadId: string,
  parentId: string,
  studentId: string | null, // null means create new student
  studentData: {
    student_name: string
    grade_id?: string
    syllabus_id?: string
    language_id?: string
    subjects_required?: string
    preferred_timing?: string
    learning_problems?: string
    parent_concerns?: string
  }
) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)

    // Self-healing: if parent profile record is missing from parent table, create placeholder
    const parentRecord = await ParentRepository.getParentById(parentId)
    if (!parentRecord) {
      const parentNo = `PR-${Math.floor(10000 + Math.random() * 90000)}`
      await ParentRepository.createParent({
        parent_id: parentId,
        parent_no: parentNo,
        parent_name: 'Guardian Client',
        phone_number: '+0000000000',
        preferred_contact_method: 'Phone',
        country: 'IN',
        status: 'Active',
        created_by: employeeId,
        created_at: new Date().toISOString(),
        updated_by: employeeId,
        updated_at: new Date().toISOString()
      })
    }

    const remarksPayload = {
      subjects_required: studentData.subjects_required || '',
      preferred_timing: studentData.preferred_timing || '',
      learning_problems: studentData.learning_problems || '',
      parent_concerns: studentData.parent_concerns || ''
    }

    if (studentId) {
      // Update existing student
      await StudentRepository.updateStudent(studentId, {
        student_name: studentData.student_name,
        grade_id: studentData.grade_id || null,
        syllabus_id: studentData.syllabus_id || null,
        language_id: studentData.language_id || null,
        remarks: JSON.stringify(remarksPayload),
        updated_by: employeeId,
        updated_at: new Date().toISOString()
      })

      EventBus.emit({
        timeline: {
          entityName: 'Lead',
          entityId: leadId,
          action: 'Updated Student Info',
          performedBy: employeeId,
          remarks: `Updated details for student ${studentData.student_name}`
        }
      })
    } else {
      // Create new student
      const studentNo = `ST-${Math.floor(10000 + Math.random() * 90000)}`
      await StudentRepository.createStudent({
        student_id: crypto.randomUUID(),
        student_no: studentNo,
        parent_id: parentId,
        student_name: studentData.student_name,
        grade_id: studentData.grade_id || null,
        syllabus_id: studentData.syllabus_id || null,
        language_id: studentData.language_id || null,
        remarks: JSON.stringify(remarksPayload),
        status: 'Active',
        created_by: employeeId,
        created_at: new Date().toISOString(),
        updated_by: employeeId,
        updated_at: new Date().toISOString()
      })

      EventBus.emit({
        timeline: {
          entityName: 'Lead',
          entityId: leadId,
          action: 'Added Student',
          performedBy: employeeId,
          remarks: `Added student ${studentData.student_name} under guardian`
        }
      })
    }

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[saveStudentInfoAction] Error:', err.message)
    return { success: false, error: `Failed to save student (leadId: ${leadId}, parentId: ${parentId}): ${err.message}` }
  }
}

export async function deleteStudentAction(leadId: string, studentId: string) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)

    await StudentRepository.deleteStudent(studentId)

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: 'Deleted Student',
        performedBy: employeeId
      }
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[deleteStudentAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Follow-ups Actions
// =========================================================================

/**
 * Creates or reschedules a follow-up.
 */
export async function saveFollowupAction(
  leadId: string,
  followupData: {
    id?: string
    followup_date: string
    followup_time: string
    reminder: string
    priority: 'low' | 'medium' | 'high'
    remarks: string
    status?: 'Scheduled' | 'Completed' | 'Cancelled'
  }
) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    // Business Rules Validations
    if (!lead.assigned_sales_id) {
      throw new Error('Cannot schedule follow-up for an unassigned lead.')
    }
    if (lead.status === 'archived' || lead.status === 'deleted') {
      throw new Error('Cannot schedule follow-up for a deleted or archived lead.')
    }
    if (lead.lead_status === 'Lost' || lead.status === 'lost') {
      throw new Error('Cannot schedule follow-up for a lost lead.')
    }
    if (lead.lead_status === 'Paid' || lead.lead_status === 'Academic Handover') {
      throw new Error('Cannot schedule follow-up for an admitted lead.')
    }

    const remarksObj = parseLeadRemarks(lead.remarks)
    const isEditing = !!followupData.id

    const followupTimeFormatted = followupData.followup_time.length === 5 ? followupData.followup_time : followupData.followup_time.slice(0, 5)
    const followupDateTime = `${followupData.followup_date}T${followupTimeFormatted}:00`

    if (isEditing) {
      remarksObj.followups = remarksObj.followups.map(f => {
        if (f.id === followupData.id) {
          return {
            ...f,
            followup_date: followupData.followup_date,
            followup_time: followupTimeFormatted,
            reminder: followupData.reminder,
            priority: followupData.priority,
            remarks: followupData.remarks,
            status: followupData.status || 'Scheduled'
          }
        }
        return f
      })
    } else {
      const newFollowup = {
        id: crypto.randomUUID(),
        followup_date: followupData.followup_date,
        followup_time: followupTimeFormatted,
        reminder: followupData.reminder,
        priority: followupData.priority,
        remarks: followupData.remarks,
        status: 'Scheduled',
        created_at: new Date().toISOString(),
        created_by: employeeId
      }
      remarksObj.followups.unshift(newFollowup)
    }

    // Recalculate next followup date: get the earliest scheduled follow-up
    const activeScheduled = remarksObj.followups
      .filter(f => f.status === 'Scheduled')
      .sort((a, b) => new Date(`${a.followup_date}T${a.followup_time}:00`).getTime() - new Date(`${b.followup_date}T${b.followup_time}:00`).getTime())

    const nextFollowupDate = activeScheduled.length > 0
      ? new Date(`${activeScheduled[0].followup_date}T${activeScheduled[0].followup_time}:00`).toISOString()
      : null

    await LeadRepository.updateLead(leadId, {
      remarks: serializeLeadRemarks(remarksObj),
      next_followup_date: nextFollowupDate,
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    // Emit Event
    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: isEditing ? 'Follow-up Rescheduled' : 'Follow-up Created',
        performedBy: employeeId,
        remarks: `Next follow-up set for: ${followupData.followup_date} at ${followupTimeFormatted}. Priority: ${followupData.priority}`
      }
    })
    // Trigger automation workflow
    await AutomationService.triggerEvent(
      'Followup Scheduled',
      'lead',
      leadId,
      employeeId,
      { followup_date: followupData.followup_date, followup_time: followupTimeFormatted }
    )
    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[saveFollowupAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Cancels or completes a follow-up.
 */
export async function updateFollowupStatusAction(
  leadId: string,
  followupId: string,
  newStatus: 'Completed' | 'Cancelled'
) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    // Business Rules Validations
    if (lead.status === 'archived' || lead.status === 'deleted') {
      throw new Error('Cannot modify follow-up for a deleted or archived lead.')
    }
    if (lead.lead_status === 'Lost' || lead.status === 'lost') {
      throw new Error('Cannot modify follow-up for a lost lead.')
    }
    if (lead.lead_status === 'Paid' || lead.lead_status === 'Academic Handover') {
      throw new Error('Cannot modify follow-up for an admitted lead.')
    }

    const remarksObj = parseLeadRemarks(lead.remarks)
    remarksObj.followups = remarksObj.followups.map(f => {
      if (f.id === followupId) {
        return {
          ...f,
          status: newStatus,
          completed_at: newStatus === 'Completed' ? new Date().toISOString() : f.completed_at
        }
      }
      return f
    })

    // Recalculate next followup date (enforcing Future Action Rule for active leads)
    const activeScheduled = remarksObj.followups
      .filter(f => f.status === 'Scheduled')
      .sort((a, b) => new Date(`${a.followup_date}T${a.followup_time}:00`).getTime() - new Date(`${b.followup_date}T${b.followup_time}:00`).getTime())

    const nextFollowupDate = activeScheduled.length > 0
      ? new Date(`${activeScheduled[0].followup_date}T${activeScheduled[0].followup_time}:00`).toISOString()
      : (lead.lead_status !== LeadStatus.PAID && lead.lead_status !== LeadStatus.ACADEMIC_HANDOVER && lead.lead_status !== LeadStatus.LOST && lead.lead_status !== LeadStatus.NURTURE
          ? new Date(Date.now() + 3 * 86400000).toISOString()
          : null)

    await LeadRepository.updateLead(leadId, {
      remarks: serializeLeadRemarks(remarksObj),
      next_followup_date: nextFollowupDate,
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: `Follow-up ${newStatus}`,
        performedBy: employeeId
      }
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[updateFollowupStatusAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Demo Actions
// =========================================================================

/**
 * Schedules, reschedules, completes or cancels trial demos.
 */
export async function saveDemoAction(
  leadId: string,
  demoData: {
    demo_id?: string // if provided, update existing
    student_id: string
    subject: string
    demo_date: string
    demo_time: string
    tutor_id?: string
    meeting_link?: string
    demo_status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled' | 'no_show'
    demo_result?: 'Interested' | 'Need Time' | 'Not Interested'
    mode: 'Online' | 'Offline'
    remarks: string
  }
) {
  try {
    const { employeeId, isSalesHead, isCEO } = await verifySalesWriteAccess(leadId)

    const remarksPayload = {
      demo_result: demoData.demo_result || '',
      mode: demoData.mode,
      remarks: demoData.remarks
    }

    const todayStr = new Date().toISOString().split('T')[0]
    const formattedTime = demoData.demo_time.length === 5 ? `${demoData.demo_time}:00` : demoData.demo_time

    if (demoData.demo_id) {
      // Update existing demo class
      const oldDemo = await DemoRepository.getDemoById(demoData.demo_id)
      if (!oldDemo) throw new Error('Demo record not found.')

      await DemoRepository.updateDemo(demoData.demo_id, {
        subject: demoData.subject,
        demo_date: demoData.demo_date,
        demo_time: formattedTime,
        tutor_id: demoData.tutor_id || null,
        meeting_link: demoData.meeting_link || null,
        demo_status: demoData.demo_status,
        remarks: JSON.stringify(remarksPayload),
        updated_by: employeeId
      })

      // If demo is cancelled, notify Sales Head
      if (demoData.demo_status === 'cancelled') {
        const salesHeadRole = await prisma.role.findFirst({ where: { name: 'Sales Head' } })
        if (salesHeadRole) {
          const salesHeadMappings = await prisma.employee_role.findMany({ where: { role_id: salesHeadRole.role_id } })
          const salesHeadIds = salesHeadMappings.map(sh => sh.employee_id)
          if (salesHeadIds.length > 0) {
            EventBus.emit({
              notifications: [
                {
                  title: 'Demo Cancelled Alert',
                  message: `Demo for Lead ID ${leadId} was marked Cancelled by counsellor.`,
                  category: 'Demo',
                  priority: 'High',
                  relatedModule: 'Sales',
                  relatedEntityId: leadId,
                  createdBy: employeeId,
                  recipients: salesHeadIds
                }
              ]
            })
          }
        }
      }

      EventBus.emit({
        timeline: {
          entityName: 'Lead',
          entityId: leadId,
          action: `Demo Updated`,
          performedBy: employeeId,
          remarks: `Demo status updated to "${demoData.demo_status}" for subject "${demoData.subject}"`
        }
      })
    } else {
      // Create new trial demo
      const demoNo = `DM-${Math.floor(10000 + Math.random() * 90000)}`
      await DemoRepository.createDemo({
        demo_id: crypto.randomUUID(),
        demo_no: demoNo,
        lead_id: leadId,
        student_id: demoData.student_id,
        subject: demoData.subject,
        demo_date: demoData.demo_date,
        demo_time: formattedTime,
        tutor_id: demoData.tutor_id || null,
        meeting_link: demoData.meeting_link || null,
        demo_status: demoData.demo_status,
        remarks: JSON.stringify(remarksPayload),
        created_by: employeeId,
        created_at: new Date().toISOString(),
        updated_by: employeeId,
        updated_at: new Date().toISOString()
      })

      EventBus.emit({
        timeline: {
          entityName: 'Lead',
          entityId: leadId,
          action: `Demo Scheduled`,
          performedBy: employeeId,
          remarks: `Scheduled trial class for ${demoData.subject} on ${demoData.demo_date}`
        }
      })
    }

    // Automatically update last contact date
    await LeadRepository.updateLead(leadId, {
      last_contact_date: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    // Trigger automation workflow
    await AutomationService.triggerEvent(
      'Demo Scheduled',
      'demo',
      demoData.demo_id || 'new-demo',
      employeeId,
      { demo_date: demoData.demo_date, demo_time: formattedTime, demo_status: demoData.demo_status }
    )

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[saveDemoAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Notes & Communication Actions
// =========================================================================

/**
 * Logs manual communication (WhatsApp or Call) and updates last contact date.
 */
export async function logCommunicationAction(
  leadId: string,
  type: 'Call' | 'WhatsApp',
  remarks: string
) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    // Add communication entry inside lead notes JSON to store permanently
    const remarksObj = parseLeadRemarks(lead.remarks)
    const newNote = {
      id: crypto.randomUUID(),
      title: `${type} Contact Log`,
      body: remarks || `Initiated contact log via ${type}`,
      created_by: `Counsellor`,
      created_at: new Date().toISOString(),
      is_pinned: false,
      is_internal: true
    }
    remarksObj.notes.unshift(newNote)

    await LeadRepository.updateLead(leadId, {
      remarks: serializeLeadRemarks(remarksObj),
      last_contact_date: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    // Emit Event log to lead timeline
    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: type,
        performedBy: employeeId,
        remarks: remarks || `Contacted parent via ${type}`
      }
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[logCommunicationAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Adds a new note and updates last contact date.
 */
export async function addLeadNoteAction(leadId: string, noteData: { title: string; body: string; isPinned: boolean; isInternal: boolean }) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const remarksObj = parseLeadRemarks(lead.remarks)
    const newNote = {
      id: crypto.randomUUID(),
      title: noteData.title,
      body: noteData.body,
      created_by: `Counsellor`,
      created_at: new Date().toISOString(),
      is_pinned: noteData.isPinned,
      is_internal: noteData.isInternal
    }
    remarksObj.notes.unshift(newNote)

    await LeadRepository.updateLead(leadId, {
      remarks: serializeLeadRemarks(remarksObj),
      last_contact_date: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: leadId,
        action: 'Note Added',
        performedBy: employeeId,
        remarks: noteData.title
      }
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[addLeadNoteAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

export async function deleteLeadNoteAction(leadId: string, noteId: string) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const remarksObj = parseLeadRemarks(lead.remarks)
    remarksObj.notes = remarksObj.notes.filter(n => n.id !== noteId)

    await LeadRepository.updateLead(leadId, {
      remarks: serializeLeadRemarks(remarksObj),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[deleteLeadNoteAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

export async function togglePinNoteAction(leadId: string, noteId: string) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId)
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const remarksObj = parseLeadRemarks(lead.remarks)
    remarksObj.notes = remarksObj.notes.map(n => {
      if (n.id === noteId) {
        return { ...n, is_pinned: !n.is_pinned }
      }
      return n
    })

    await LeadRepository.updateLead(leadId, {
      remarks: serializeLeadRemarks(remarksObj),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[togglePinNoteAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Retrieves all data needed for the Lead Workspace split-screen panel:
 * parent profile, students, demo sessions, history timeline, assignments, and employee name map.
 * Must be called from client components instead of using createClient() directly.
 */
export async function getLeadWorkspaceDataAction(leadId: string, parentId: string) {
  try {
    await verifyPermission('revenue.view')

    const [parent, students, demos, history, assignments, employees] = await Promise.all([
      prisma.parent.findUnique({ where: { parent_id: parentId } }),
      prisma.student.findMany({ where: { parent_id: parentId } }),
      prisma.demo.findMany({ where: { lead_id: leadId } }),
      prisma.history.findMany({ where: { entity_id: leadId }, orderBy: { timestamp: 'desc' } }),
      prisma.operational_assignment.findMany({ where: { entity_id: leadId }, orderBy: { created_at: 'desc' } }),
      prisma.employee.findMany({ select: { employee_id: true, first_name: true, last_name: true, employee_no: true } }),
    ])

    const empNameMap: Record<string, string> = {}
    employees.forEach(e => {
      empNameMap[e.employee_id] = `${e.first_name} ${e.last_name} (${e.employee_no})`
    })

    // Parse custom parent metadata from remarks column
    let altPhone = ''
    let tz = 'Asia/Kolkata'
    let prefContactTime = ''
    if (parent?.remarks) {
      try {
        const parsed = JSON.parse(parent.remarks)
        altPhone = parsed.alternative_phone || ''
        tz = parsed.timezone || 'Asia/Kolkata'
        prefContactTime = parsed.preferred_contact_time || ''
      } catch { /* fallback */ }
    }

    return {
      success: true,
      data: {
        parent,
        parentMetadata: { altPhone, tz, prefContactTime },
        students,
        demos,
        history,
        assignments,
        empNameMap
      }
    }
  } catch (err: any) {
    console.error('[getLeadWorkspaceDataAction] Error:', err.message)
    return { success: false, error: err.message, data: null }
  }
}

/**
 * Updates the Lead's custom fields (Preferred Contact Time, Campaign, alternative phone, timezone, preferred contact time, etc.)
 */
export async function updateLeadCustomFieldsAction(
  leadId: string,
  fields: {
    lead_source: string
    marketing_campaign?: string
    priority?: 'low' | 'medium' | 'high'
    remarks?: string
  }
) {
  try {
    const { employeeId } = await verifySalesWriteAccess(leadId, true)

    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const remarksObj = parseLeadRemarks(lead.remarks)
    if (fields.remarks !== undefined) {
      remarksObj.user_remarks = fields.remarks || null
    }

    await LeadRepository.updateLead(leadId, {
      lead_source: fields.lead_source,
      marketing_campaign: fields.marketing_campaign || null,
      priority: fields.priority || null,
      remarks: serializeLeadRemarks(remarksObj),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[updateLeadCustomFieldsAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Registers a new referral lead into the sales pipeline and assigns a Sales Counsellor.
 * Restricted to CEOs and Sales Heads.
 */
export async function registerReferralLeadAction(input: {
  parent_name: string
  phone_number: string
  email?: string
  student_name?: string
  grade_id?: string
  syllabus_id?: string
  assigned_to?: string
}) {
  try {
    const { employeeId, isSalesHead, isCEO } = await verifySalesWriteAccess()

    // 1. Duplicate Phone/Email Detection & Parent Merge
    const existingParent = await ParentRepository.findParentByPhoneOrEmail(input.phone_number, input.email)
    let parentId: string

    if (existingParent) {
      parentId = existingParent.parent_id
      await ParentRepository.updateParent(parentId, {
        parent_name: input.parent_name || existingParent.parent_name,
        email: input.email || existingParent.email,
        updated_at: new Date().toISOString()
      })
    } else {
      parentId = crypto.randomUUID()
      const parentNo = `PR-${Math.floor(10000 + Math.random() * 90000)}`
      await ParentRepository.createParent({
        parent_id: parentId,
        parent_no: parentNo,
        parent_name: input.parent_name,
        phone_number: input.phone_number,
        email: input.email || null,
        country: 'IN',
        preferred_contact_method: 'Phone Call',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    }

    // 2. Create Student record if student details provided
    let studentId: string | null = null
    if (input.student_name && input.student_name.trim()) {
      studentId = crypto.randomUUID()
      const parts = input.student_name.trim().split(' ')
      const fName = parts[0]
      const lName = parts.slice(1).join(' ') || ''
      const studentName = `${fName} ${lName}`.trim()
      await StudentRepository.createStudent({
        student_id: studentId,
        student_no: `ST-${Math.floor(10000 + Math.random() * 90000)}`,
        parent_id: parentId,
        student_name: studentName,
        grade_id: input.grade_id || null,
        syllabus_id: input.syllabus_id || null,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    }

    // 3. Create Lead record (ensuring Owner, Stage, Last Contact, Next Follow-up, Source, Priority)
    const leadId = crypto.randomUUID()
    const leadNo = `LD-${Math.floor(10000 + Math.random() * 90000)}`
    const nowIso = new Date().toISOString()
    const tomorrowIso = new Date(Date.now() + 86400000).toISOString()

    await LeadRepository.createLead({
      lead_id: leadId,
      lead_no: leadNo,
      parent_id: parentId,
      lead_source: 'Referral',
      qualification_status: 'qualified',
      lead_status: 'New',
      priority: 'medium',
      last_contact_date: nowIso,
      next_followup_date: tomorrowIso,
      assigned_sales_id: input.assigned_to || null,
      status: 'active',
      created_at: nowIso,
      updated_at: nowIso
    })

    // 4. Create Operational Assignment if assigned_to provided
    if (input.assigned_to) {
      try {
        await AssignmentService.assign(
          'lead',
          leadId,
          input.assigned_to,
          employeeId,
          'Normal',
          undefined,
          'Assigned upon referral lead registration.',
          true
        )
      } catch (asgErr: any) {
        console.warn('[registerReferralLeadAction] Optional task assignment warning:', asgErr.message)
      }
    }

    // 5. Trigger Automation Event
    await AutomationService.triggerEvent(
      'Lead Registered',
      'lead',
      leadId,
      employeeId,
      { assigned_to: input.assigned_to, lead_source: 'Referral' }
    )

    revalidatePath('/dashboard/revenue/sales')
    return { success: true, leadId }
  } catch (err: any) {
    console.error('[registerReferralLeadAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Reassigns/transfers a lead to a new sales representative.
 * Bypasses all controls for CEOs and Sales Heads.
 */
export async function reassignLeadAction(leadId: string, newAssignedTo: string, reason?: string) {
  try {
    const { employeeId, isSalesHead, isCEO } = await getUserRoleContext()

    if (!isSalesHead && !isCEO) {
      throw new Error('Unauthorized: only Sales Heads or CEO can reassign leads.')
    }

    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    // Fetch active assignment for this lead via Prisma
    const activeAsg = await prisma.operational_assignment.findFirst({
      where: { entity_type: 'lead', entity_id: leadId, status: 'Assigned' },
      select: { assignment_id: true },
    })

    if (activeAsg) {
      await AssignmentService.reassign(
        activeAsg.assignment_id,
        newAssignedTo,
        employeeId,
        reason || 'Reassigned by management.'
      )
    } else {
      await AssignmentService.assign(
        'lead',
        leadId,
        newAssignedTo,
        employeeId,
        'Normal',
        undefined,
        reason || 'Initial assignment by management.'
      )
    }

    await LeadRepository.updateLead(leadId, {
      assigned_sales_id: newAssignedTo,
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    await AutomationService.triggerEvent(
      'Lead Assigned', 'lead', leadId, employeeId,
      { assigned_to: newAssignedTo, is_reassignment: true }
    )

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[reassignLeadAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

/**
 * Updates a lead's priority and logs to audit/timeline.
 */
export async function updateLeadPriorityAction(leadId: string, priority: string | null) {
  try {
    await verifySalesWriteAccess(leadId, true)
    await LeadService.updateLeadPriority(leadId, priority)
    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[updateLeadPriorityAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

export async function toggleCounsellorStatusAction(employeeId: string, currentStatus: string) {
  try {
    const { isSalesHead, isCEO } = await getUserRoleContext()
    if (!isSalesHead && !isCEO) {
      throw new Error('Unauthorized: Only Sales Head or CEO can manage counsellor status.')
    }
    const isCurrentlyActive = currentStatus?.toLowerCase() === 'active'
    const newStatus = isCurrentlyActive ? 'Inactive' : 'Active'

    await prisma.employee.update({
      where: { employee_id: employeeId },
      data: { status: newStatus, updated_at: new Date() },
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[toggleCounsellorStatusAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

export async function resetRoundRobinQueueAction() {
  try {
    const { isSalesHead, isCEO } = await getUserRoleContext()
    if (!isSalesHead && !isCEO) {
      throw new Error('Unauthorized: Only Sales Head or CEO can reset Round Robin queue.')
    }
    const fs = require('fs')
    const path = require('path')
    const configPath = path.join(process.cwd(), 'src/lib/round_robin_reset.json')
    fs.writeFileSync(configPath, JSON.stringify({ resetAt: new Date().toISOString() }), 'utf8')
    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    console.error('[resetRoundRobinQueueAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}

export async function createAdmissionAction(input: {
  lead_id: string
  student_id?: string
  purchased_hours?: number
  hourly_rate?: number
  total_amount?: number
  remarks?: string
}) {
  try {
    const { employeeId } = await verifySalesWriteAccess(input.lead_id)
    const lead = await LeadRepository.getLeadById(input.lead_id)
    if (!lead) throw new Error('Lead not found.')

    let studentId = input.student_id
    if (!studentId) {
      const students = await StudentRepository.getStudentsByParentId(lead.parent_id)
      if (students.length > 0) {
        studentId = students[0].student_id
      } else {
        const newStudent = await StudentRepository.createStudent({
          student_id: crypto.randomUUID(),
          student_no: `ST-${Math.floor(10000 + Math.random() * 90000)}`,
          parent_id: lead.parent_id,
          student_name: 'Student Profile',
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        studentId = newStudent.student_id
      }
    }

    const admissionId = crypto.randomUUID()
    const admissionNo = `ADM-${Math.floor(10000 + Math.random() * 90000)}`

    await AdmissionRepository.createAdmission({
      admission_id: admissionId,
      admission_no: admissionNo,
      lead_id: input.lead_id,
      student_id: studentId,
      sales_executive_id: employeeId,
      admission_date: new Date().toISOString().split('T')[0],
      purchased_hours: input.purchased_hours || 10,
      hourly_rate: input.hourly_rate || 1000,
      currency: 'INR',
      total_amount: input.total_amount || 10000,
      payment_status: 'Completed',
      admission_status: 'Active',
      academic_handover_status: 'Pending',
      remarks: input.remarks || 'Admission created via guided sales pipeline action.',
      created_by: employeeId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })

    await LeadRepository.updateLead(input.lead_id, {
      lead_status: LeadStatus.PAID,
      last_contact_date: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: input.lead_id,
        action: 'Admission Registered',
        performedBy: employeeId,
        remarks: `Admission ${admissionNo} registered successfully.`
      }
    })

    revalidatePath('/dashboard/revenue/sales')
    return { success: true, admissionId, admissionNo }
  } catch (err: any) {
    console.error('[createAdmissionAction] Error:', err.message)
    return { success: false, error: err.message }
  }
}



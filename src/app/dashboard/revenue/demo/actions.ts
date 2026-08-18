'use server'

import { revalidatePath as nextRevalidatePath } from 'next/cache'

function revalidatePath(path: string) {
  nextRevalidatePath(path)
  nextRevalidatePath('/dashboard')
  nextRevalidatePath('/dashboard/revenue/sales')
  nextRevalidatePath('/dashboard/revenue/leads')
  nextRevalidatePath('/dashboard/revenue/demo')
}
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { DemoRepository } from '@/repositories/DemoRepository'
import { StudentRepository } from '@/repositories/StudentRepository'
import { ParentRepository } from '@/repositories/ParentRepository'
import { LeadRepository } from '@/repositories/LeadRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { getUserRoleContext } from '../sales/actions'
import { EventBus } from '@/lib/platform/EventBus'

// =========================================================================
// Types
// =========================================================================

export interface DemoWithRelations {
  demo_id: string
  demo_no: string
  lead_id: string
  student_id: string
  subject: string
  tutor_id: string | null
  coordinator_id: string | null
  demo_date: string
  demo_time: string
  meeting_link: string | null
  attendance: string | null
  demo_status: string
  strengths: string | null
  weaknesses: string | null
  roadmap: string | null
  recommendation: string | null
  remarks: string | null
  created_at: Date
  created_by: string | null
  updated_at: Date
  updated_by: string | null
  // Joined relations
  student_name?: string
  student_no?: string
  parent_name?: string
  parent_phone?: string
  lead_no?: string
  lead_status?: string
  assigned_sales_name?: string
  tutor_name?: string
}

// =========================================================================
// Data Fetch Action
// =========================================================================

/**
 * Fetches all demos with enriched student, parent, lead, and tutor information.
 */
export async function getDemoWorkspaceDataAction() {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false as const, error: err.message }
  }

  try {
    const { isSalesCounsellor, isSalesHead, isCEO, isExecManager, employeeId } = await getUserRoleContext()

    // 1. Fetch all demos
    const demoList = await DemoRepository.getDemos()

    // 2. Collect unique IDs for batch resolution
    const studentIds = Array.from(new Set(demoList.map(d => d.student_id).filter(Boolean)))
    const tutorIds = Array.from(new Set(demoList.map(d => d.tutor_id).filter(Boolean))) as string[]
    const leadIds = Array.from(new Set(demoList.map(d => d.lead_id).filter(Boolean)))

    // 3. Batch fetch students
    const students = await StudentRepository.getStudentsByIds(studentIds)
    const studentMap: Record<string, { student_name: string; student_no: string; parent_id: string }> = {}
    students.forEach(s => {
      studentMap[s.student_id] = {
        student_name: s.student_name || '—',
        student_no: s.student_no || '—',
        parent_id: s.parent_id
      }
    })

    // 4. Batch fetch parents (via student->parent_id)
    const parentIds = Array.from(new Set(Object.values(studentMap).map(s => s.parent_id).filter(Boolean)))
    const parents = await ParentRepository.getParentsByIds(parentIds)
    const parentMap: Record<string, { parent_name: string; phone_number: string }> = {}
    parents.forEach(p => {
      parentMap[p.parent_id] = {
        parent_name: p.parent_name || '—',
        phone_number: p.phone_number || '—'
      }
    })

    // 5. Batch fetch lead context
    const leads = await LeadRepository.getLeadsByIds(leadIds)
    const leadMap: Record<string, { lead_no: string; lead_status: string; assigned_sales_id: string | null }> = {}
    leads.forEach(l => {
      leadMap[l.lead_id] = {
        lead_no: l.lead_no,
        lead_status: l.lead_status,
        assigned_sales_id: l.assigned_sales_id
      }
    })

    // 6. Batch fetch employee names for tutors and sales assigned
    const salesIds = Array.from(new Set(
      Object.values(leadMap).map(l => l.assigned_sales_id).filter(Boolean)
    )) as string[]
    const allEmpIds = Array.from(new Set([...tutorIds, ...salesIds]))
    const employees = await EmployeeRepository.getEmployeesByIds(allEmpIds)
    const employeeMap: Record<string, string> = {}
    employees.forEach(e => {
      employeeMap[e.employee_id] = `${e.first_name} ${e.last_name}`
    })

    // 7. Enrich demos with joined data
    let enriched: DemoWithRelations[] = demoList.map(d => {
      const student = studentMap[d.student_id]
      const parent = student ? parentMap[student.parent_id] : null
      const lead = leadMap[d.lead_id]
      return {
        ...d,
        student_name: student?.student_name || '—',
        student_no: student?.student_no || '—',
        parent_name: parent?.parent_name || '—',
        parent_phone: parent?.phone_number || '—',
        lead_no: lead?.lead_no || '—',
        lead_status: lead?.lead_status || '—',
        assigned_sales_name: lead?.assigned_sales_id ? (employeeMap[lead.assigned_sales_id] || '—') : '—',
        tutor_name: d.tutor_id ? (employeeMap[d.tutor_id] || '—') : 'Unassigned'
      }
    })

    if (isSalesCounsellor && !isSalesHead && !isCEO && !isExecManager) {
      enriched = enriched.filter(d => leadMap[d.lead_id]?.assigned_sales_id === employeeId)
    }

    // 8. Fetch all active employees for dropdown use (tutor assignment)
    const allEmployees = await EmployeeRepository.listEmployees()
    const activeEmployees = allEmployees
      .filter(e => e.status === 'Active')
      .map(e => ({
        employee_id: e.employee_id,
        first_name: e.first_name,
        last_name: e.last_name,
        employee_no: e.employee_no,
      }))
      .sort((a, b) => a.first_name.localeCompare(b.first_name))

    return {
      success: true as const,
      demos: enriched,
      employees: activeEmployees
    }
  } catch (err: any) {
    console.error('[getDemoWorkspaceDataAction] Error:', err.message)
    return { success: false as const, error: err.message }
  }
}

// =========================================================================
// Tutor Assignment
// =========================================================================

/**
 * Assigns or changes the tutor for a demo.
 */
export async function assignTutorAction(
  demoId: string,
  tutorId: string,
  meetingLink?: string
) {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const employeeId = await getCurrentEmployeeId()
    const demo = await DemoRepository.getDemoById(demoId)
    if (!demo) throw new Error('Demo record not found.')

    await DemoRepository.updateDemo(demoId, {
      tutor_id: tutorId,
      meeting_link: meetingLink || demo.meeting_link,
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: demo.lead_id,
        action: 'Tutor Assigned',
        performedBy: employeeId,
        remarks: `Tutor assigned to demo ${demo.demo_no} for subject "${demo.subject}"`
      }
    })

    revalidatePath('/dashboard/revenue/demo')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Reschedule
// =========================================================================

/**
 * Reschedules a demo to a new date and time.
 */
export async function rescheduleDemoAction(
  demoId: string,
  newDate: string,
  newTime: string,
  reason: string
) {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const employeeId = await getCurrentEmployeeId()
    const demo = await DemoRepository.getDemoById(demoId)
    if (!demo) throw new Error('Demo record not found.')

    const formattedTime = newTime.length === 5 ? `${newTime}:00` : newTime

    await DemoRepository.updateDemo(demoId, {
      demo_date: newDate,
      demo_time: formattedTime,
      demo_status: 'Rescheduled',
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: demo.lead_id,
        action: 'Demo Rescheduled',
        performedBy: employeeId,
        remarks: `Demo ${demo.demo_no} rescheduled to ${newDate} at ${formattedTime}. Reason: ${reason}`
      }
    })

    revalidatePath('/dashboard/revenue/demo')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Attendance Recording
// =========================================================================

/**
 * Records attendance for a demo session.
 */
export async function recordAttendanceAction(
  demoId: string,
  attendance: {
    tutor_attended: boolean
    student_attended: boolean
    parent_attended: boolean
    coordinator_attended: boolean
  }
) {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const employeeId = await getCurrentEmployeeId()
    const demo = await DemoRepository.getDemoById(demoId)
    if (!demo) throw new Error('Demo record not found.')

    const attendanceStr = JSON.stringify(attendance)

    await DemoRepository.updateDemo(demoId, {
      attendance: attendanceStr,
      updated_by: employeeId
    })

    revalidatePath('/dashboard/revenue/demo')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Assessment & Roadmap
// =========================================================================

/**
 * Saves the academic assessment and roadmap for a demo.
 */
export async function saveAssessmentAction(
  demoId: string,
  data: {
    strengths: string
    weaknesses: string
    roadmap: string
    recommendation: string
  }
) {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const employeeId = await getCurrentEmployeeId()
    const demo = await DemoRepository.getDemoById(demoId)
    if (!demo) throw new Error('Demo record not found.')

    await DemoRepository.updateDemo(demoId, {
      strengths: data.strengths || null,
      weaknesses: data.weaknesses || null,
      roadmap: data.roadmap || null,
      recommendation: data.recommendation || null,
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: demo.lead_id,
        action: 'Roadmap Submitted',
        performedBy: employeeId,
        remarks: `Assessment and roadmap submitted for demo ${demo.demo_no}`
      }
    })

    revalidatePath('/dashboard/revenue/demo')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Complete Demo
// =========================================================================

/**
 * Marks a demo as completed. Validates that attendance and roadmap are submitted.
 */
export async function completeDemoAction(demoId: string) {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const employeeId = await getCurrentEmployeeId()
    const demo = await DemoRepository.getDemoById(demoId)
    if (!demo) throw new Error('Demo record not found.')

    if (!demo.attendance) {
      throw new Error('Attendance must be recorded before completing the demo.')
    }
    if (!demo.roadmap) {
      throw new Error('Roadmap must be submitted before completing the demo.')
    }
    if (!demo.recommendation) {
      throw new Error('Recommendation must be submitted before completing the demo.')
    }

    await DemoRepository.updateDemo(demoId, {
      demo_status: 'Completed',
      coordinator_id: employeeId,
      updated_by: employeeId
    })

    EventBus.emit({
      timeline: {
        entityName: 'Lead',
        entityId: demo.lead_id,
        action: 'Demo Completed',
        performedBy: employeeId,
        remarks: `Demo ${demo.demo_no} marked as completed. Student returned to Sales pipeline.`
      }
    })

    revalidatePath('/dashboard/revenue/demo')
    revalidatePath('/dashboard/revenue/sales')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// =========================================================================
// Update Meeting Link
// =========================================================================

/**
 * Updates the meeting link for a demo.
 */
export async function updateMeetingLinkAction(demoId: string, meetingLink: string) {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    const employeeId = await getCurrentEmployeeId()
    const demo = await DemoRepository.getDemoById(demoId)
    if (!demo) throw new Error('Demo record not found.')

    await DemoRepository.updateDemo(demoId, {
      meeting_link: meetingLink || null,
      updated_by: employeeId
    })

    revalidatePath('/dashboard/revenue/demo')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

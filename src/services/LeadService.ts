import { LeadRepository } from '@/repositories/LeadRepository'
import { ParentRepository } from '@/repositories/ParentRepository'
import { StudentRepository } from '@/repositories/StudentRepository'
import { DemoRepository } from '@/repositories/DemoRepository'
import { AdmissionRepository } from '@/repositories/AdmissionRepository'
import { PaymentRepository, RawPayment } from '@/repositories/PaymentRepository'
import { LeadInput } from '@/lib/validation/lead.schema'
import { LeadStatus } from '@/lib/constants/leadStatus'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { AssignmentService } from '@/services/AssignmentService'
import { AutomationService } from '@/services/AutomationService'


/**
 * LeadService handles all business rules, orchestration of workflows,
 * database updates coordinate across multiple repositories, and validation mapping.
 * It is completely independent of HTTP transport / Server Actions framework.
 */
export class LeadService {
  /**
   * Orchestrates creating a parent profile and an associated lead record.
   */
  static async createLead(validatedInput: LeadInput, performerId?: string): Promise<void> {
    // Duplicate Phone / Email Detection & Parent Merge
    let parentId: string
    try {
      const existingParent = await ParentRepository.findParentByPhoneOrEmail(validatedInput.phone_number, validatedInput.email)
      if (existingParent) {
        parentId = existingParent.parent_id
        await ParentRepository.updateParent(parentId, {
          parent_name: validatedInput.parent_name || existingParent.parent_name,
          email: validatedInput.email || existingParent.email,
          updated_at: new Date().toISOString()
        })
      } else {
        parentId = crypto.randomUUID()
        const parentNo = `PR-${Math.floor(10000 + Math.random() * 90000)}`
        await ParentRepository.createParent({
          parent_id: parentId,
          parent_no: parentNo,
          parent_name: validatedInput.parent_name,
          phone_number: validatedInput.phone_number,
          email: validatedInput.email || null,
          country: 'IN',
          preferred_contact_method: validatedInput.preferred_contact_method || 'Phone Call',
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
      }
    } catch (err: any) {
      console.error('[LeadService:createLead] Parent handling failed:', err.message)
      throw new Error(`Parent profile failed: ${err.message}`)
    }

    // Create Lead record
    const leadId = crypto.randomUUID()
    const leadNo = `LD-${Math.floor(10000 + Math.random() * 90000)}`
    const nowIso = new Date().toISOString()
    const tomorrowIso = new Date(Date.now() + 86400000).toISOString()

    try {
      await LeadRepository.createLead({
        lead_id: leadId,
        lead_no: leadNo,
        parent_id: parentId,
        lead_source: validatedInput.lead_source || 'Inbound',
        marketing_campaign: validatedInput.marketing_campaign || null,
        qualification_status: 'unqualified',                // New leads are always unqualified initially
        lead_status: LeadStatus.NEW,                         // New leads always start as 'New'
        priority: validatedInput.priority || 'medium',
        last_contact_date: nowIso,
        next_followup_date: tomorrowIso,
        remarks: validatedInput.remarks || null,
        status: 'active',
        created_at: nowIso,
        updated_at: nowIso
      })
    } catch (err: any) {
      console.error('[LeadService:createLead] Lead creation failed:', err.message)
      // Attempt cleaning up parent record to prevent orphans
      try {
        await ParentRepository.deleteParent(parentId)
      } catch (cleanupErr: any) {
        console.error('[LeadService:createLead] Orphan parent cleanup failed:', cleanupErr.message)
      }
      throw new Error(`Lead record failed: ${err.message}`)
    }

    // Auto-assign lead to the least busy Sales Counsellor
    const creatorId = performerId || 'a5879a9c-0c15-46f9-8d76-c0c5b36bd63b' // fallback to CEO/system id
    try {
      await this.assignLeadToLeastBusyCounsellor(leadId, creatorId)
    } catch (err: any) {
      console.error('[LeadService:createLead] Workload auto-assignment failed:', err.message)
    }
  }

  /**
   * Orchestrates updating an existing lead and parent profile.
   */
  static async updateLead(leadId: string, parentId: string, validatedInput: LeadInput): Promise<void> {
    // 1. Update Parent record
    try {
      await ParentRepository.updateParent(parentId, {
        parent_name: validatedInput.parent_name,
        phone_number: validatedInput.phone_number,
        email: validatedInput.email || null,
        preferred_contact_method: validatedInput.preferred_contact_method || 'Phone Call',
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[LeadService:updateLead] Parent update failed:', err.message)
      throw new Error(`Parent profile update failed: ${err.message}`)
    }

    // 2. Update Lead record
    try {
      await LeadRepository.updateLead(leadId, {
        lead_source: validatedInput.lead_source,
        marketing_campaign: validatedInput.marketing_campaign || null,
        qualification_status: validatedInput.lead_status === LeadStatus.QUALIFIED ? 'qualified' : 'unqualified',
        lead_status: validatedInput.lead_status,
        priority: validatedInput.priority || null,
        remarks: validatedInput.remarks || null,
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[LeadService:updateLead] Lead update failed:', err.message)
      throw new Error(`Lead record update failed: ${err.message}`)
    }
  }

  /**
   * Updates only the lead_status field of a lead.
   * Used by the inline status selector in LeadDetailsDrawer.
   * Recalculates qualification_status to stay consistent with business rules.
   */
  static async updateLeadStatus(leadId: string, status: string): Promise<void> {
    try {
      await LeadRepository.updateLead(leadId, {
        lead_status: status,
        qualification_status: status === LeadStatus.QUALIFIED ? 'qualified' : 'unqualified',
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[LeadService:updateLeadStatus] Status update failed:', err.message)
      throw new Error(`Status update failed: ${err.message}`)
    }
  }

  /**
   * Updates only the priority field of a lead.
   * Used by the inline priority selector in LeadDetailsDrawer.
   */
  static async updateLeadPriority(leadId: string, priority: string | null): Promise<void> {
    try {
      await LeadRepository.updateLead(leadId, {
        priority: priority || null,
        updated_at: new Date().toISOString()
      })
    } catch (err: any) {
      console.error('[LeadService:updateLeadPriority] Priority update failed:', err.message)
      throw new Error(`Priority update failed: ${err.message}`)
    }
  }

  /**
   * Orchestrates deleting a lead record and optionally cleaning up orphaned parent profile.
   */
  static async deleteLead(leadId: string, parentId?: string): Promise<void> {
    // Delete lead record first
    try {
      await LeadRepository.deleteLead(leadId)
    } catch (err: any) {
      console.error('[LeadService:deleteLead] Lead deletion failed:', err.message)
      throw new Error(`Lead deletion failed: ${err.message}`)
    }

    // Delete parent profile if provided and not shared
    if (parentId) {
      try {
        const siblingLeads = await LeadRepository.getLeadsByParentId(parentId)
        if (siblingLeads.length === 0) {
          await ParentRepository.deleteParent(parentId)
        }
      } catch (err: any) {
        console.error('[LeadService:deleteLead] Parent check or deletion failed:', err.message)
        // Parent delete error should not revert lead deletion success
      }
    }
  }

  /**
   * Orchestrates bulk status updates of multiple leads.
   */
  static async bulkUpdateLeadStatus(leadIds: string[], status: string): Promise<void> {
    try {
      const qualificationStatus = status === LeadStatus.QUALIFIED ? 'qualified' : 'unqualified'
      await LeadRepository.bulkUpdateStatus(leadIds, status, qualificationStatus)
    } catch (err: any) {
      console.error('[LeadService:bulkUpdateLeadStatus] Bulk update failed:', err.message)
      throw new Error(err.message)
    }
  }

  /**
   * Orchestrates bulk deletion of multiple leads and parent cleanup.
   */
  static async bulkDeleteLeads(leadIds: string[]): Promise<void> {
    let parentIds: string[] = []

    try {
      parentIds = await LeadRepository.getParentIdsForLeads(leadIds)
    } catch (err: any) {
      console.error('[LeadService:bulkDeleteLeads] Get parent IDs failed:', err.message)
      throw new Error(err.message)
    }

    // Delete lead records
    try {
      await LeadRepository.bulkDelete(leadIds)
    } catch (err: any) {
      console.error('[LeadService:bulkDeleteLeads] Bulk delete failed:', err.message)
      throw new Error(err.message)
    }

    // Clean up orphan parent profiles
    if (parentIds.length > 0) {
      for (const pId of parentIds) {
        try {
          const siblings = await LeadRepository.getLeadsByParentId(pId)
          if (siblings.length === 0) {
            await ParentRepository.deleteParent(pId)
          }
        } catch (err: any) {
          console.error('[LeadService:bulkDeleteLeads] Orphan cleanup failed for parent:', pId, err.message)
        }
      }
    }
  }

  /**
   * Orchestrates fetching all related database entities for a lead.
   */
  static async getLeadRelations(leadId: string, parentId: string) {
    // Fetch Students, Demos, Admissions in parallel — they are all independent
    const [students, demos, admissions] = await Promise.all([
      StudentRepository.getStudentsByParentId(parentId),
      DemoRepository.getDemosByLeadId(leadId),
      AdmissionRepository.getAdmissionsByLeadId(leadId),
    ])

    const admissionIds = admissions.map(a => a.admission_id)

    // 4. Fetch Payments linked to those admissions (depends on admission IDs from above)
    let payments: RawPayment[] = []
    if (admissionIds.length > 0) {
      payments = await PaymentRepository.getPaymentsByAdmissionIds(admissionIds)
    }

    return {
      students,
      demos,
      admissions,
      payments
    }
  }

  /**
   * Helper to parse the serialized JSON layout inside the lead remarks column.
   */
  static parseRemarks(remarks: string | null): LeadRemarksPayload {
    if (!remarks) {
      return { user_remarks: null, notes: [], attachments: [], followups: [] }
    }
    const cleanRemarks = remarks.trim()
    if (!cleanRemarks.startsWith('{')) {
      return { user_remarks: cleanRemarks, notes: [], attachments: [], followups: [] }
    }
    try {
      const parsed = JSON.parse(cleanRemarks)
      return {
        user_remarks: parsed.user_remarks || null,
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        attachments: Array.isArray(parsed.attachments) ? parsed.attachments : [],
        followups: Array.isArray(parsed.followups) ? parsed.followups : []
      }
    } catch (err) {
      console.warn('[LeadService:parseRemarks] JSON parse failed, returning legacy string:', err)
      return { user_remarks: cleanRemarks, notes: [], attachments: [], followups: [] }
    }
  }

  /**
   * Helper to serialize the JSON layout back into the lead remarks column.
   */
  static serializeRemarks(payload: LeadRemarksPayload): string {
    return JSON.stringify(payload)
  }

  /**
   * Automatically assigns a lead to the active Sales Counsellor using Round Robin logic.
   */
  static async assignLeadToLeastBusyCounsellor(leadId: string, performerId: string): Promise<void> {
    const supabase = createAdminClient()

    // 1. Fetch active 'Sales Counsellor' role
    const { data: roleData, error: roleErr } = await supabase
      .from('role')
      .select('role_id')
      .eq('name', 'Sales Counsellor')
      .eq('status', 'Active')
      .maybeSingle()

    if (roleErr || !roleData) {
      console.warn('[LeadService] Sales Counsellor role not found or inactive. Falling back to creator.')
      await LeadRepository.updateLead(leadId, { assigned_sales_id: performerId })
      return
    }

    // 2. Fetch employee roles mapped to this role ID
    const { data: mappings, error: mapErr } = await supabase
      .from('employee_role')
      .select('employee_id')
      .eq('role_id', roleData.role_id)

    if (mapErr || !mappings || mappings.length === 0) {
      console.warn('[LeadService] No employees mapped to Sales Counsellor role. Falling back to creator.')
      await LeadRepository.updateLead(leadId, { assigned_sales_id: performerId })
      return
    }

    // 3. Fetch active employees from these mappings
    const empIds = mappings.map(m => m.employee_id)
    const { data: activeEmps, error: empErr } = await supabase
      .from('employee')
      .select('employee_id, employee_no')
      .in('employee_id', empIds)
      .eq('status', 'Active')

    if (empErr || !activeEmps || activeEmps.length === 0) {
      console.warn('[LeadService] No active Sales Counsellor employees found. Falling back to creator.')
      await LeadRepository.updateLead(leadId, { assigned_sales_id: performerId })
      return
    }

    // 4. Calculate operational workload score for each active counsellor
    // Workload Score = (5 * Overdue Followups) + (4 * Today's Demos) + (2 * Active Leads) + (2 * Open Followups) + (1 * Upcoming Demos)
    const empIdsList = activeEmps.map(e => e.employee_id)
    const nowObj = new Date()
    const todayStr = nowObj.toISOString().split('T')[0]
    
    // Fetch active leads for these counsellors
    const { data: leadRows } = await supabase
      .from('lead')
      .select('lead_id, assigned_sales_id, lead_status, remarks')
      .in('assigned_sales_id', empIdsList)
      .not('lead_status', 'in', '("Paid", "Academic Handover", "Lost")')

    // Fetch demo sessions
    const { data: demoRows } = await supabase
      .from('demo')
      .select('demo_id, lead_id, demo_date, demo_status')
      .eq('demo_status', 'scheduled')

    const counsellorScores = activeEmps.map(emp => {
      const empLeads = (leadRows || []).filter(l => l.assigned_sales_id === emp.employee_id)
      const empLeadIds = new Set(empLeads.map(l => l.lead_id))
      const activeLeadsCount = empLeads.length

      const empDemos = (demoRows || []).filter(d => empLeadIds.has(d.lead_id))
      const todaysDemosCount = empDemos.filter(d => d.demo_date === todayStr).length
      const upcomingDemosCount = empDemos.filter(d => d.demo_date > todayStr).length

      let openFollowupsCount = 0
      let overdueFollowupsCount = 0

      empLeads.forEach(l => {
        if (l.remarks && l.remarks.trim().startsWith('{')) {
          try {
            const parsed = JSON.parse(l.remarks)
            if (Array.isArray(parsed.followups)) {
              parsed.followups.forEach((f: any) => {
                if (f.status === 'Scheduled') {
                  const fDate = new Date(`${f.followup_date}T${f.followup_time || '09:00'}:00`)
                  if (fDate < nowObj) {
                    overdueFollowupsCount++
                  } else {
                    openFollowupsCount++
                  }
                }
              })
            }
          } catch (e) {
            // ignore
          }
        }
      })

      const workloadScore = (5 * overdueFollowupsCount) + (4 * todaysDemosCount) + (2 * activeLeadsCount) + (2 * openFollowupsCount) + (1 * upcomingDemosCount)
      return {
        employee_id: emp.employee_id,
        employee_no: emp.employee_no,
        activeLeadsCount,
        openFollowupsCount,
        overdueFollowupsCount,
        todaysDemosCount,
        upcomingDemosCount,
        workloadScore
      }
    })

    // Sort by lowest workload score; tiebreaker by employee_no
    counsellorScores.sort((a, b) => {
      if (a.workloadScore !== b.workloadScore) {
        return a.workloadScore - b.workloadScore
      }
      return a.employee_no.localeCompare(b.employee_no)
    })

    const targetCounsellorId = counsellorScores[0].employee_id

    // 5. Trigger the Assignment Engine using AssignmentService.assign
    try {
      await AssignmentService.assign(
        'lead',
        leadId,
        targetCounsellorId,
        performerId,
        'Normal',
        undefined,
        'Auto-assignment based on Round Robin sequence.',
        true
      )

      // Keep lead's assigned_sales_id in sync
      await LeadRepository.updateLead(leadId, {
        assigned_sales_id: targetCounsellorId,
        updated_at: new Date().toISOString()
      })

      // Trigger automation workflow
      await AutomationService.triggerEvent(
        'Lead Assigned',
        'lead',
        leadId,
        performerId,
        { assigned_to: targetCounsellorId }
      )
    } catch (err: any) {
      console.error('[LeadService] Auto-assignment failed:', err.message)
      throw err
    }
  }

  /**
   * Retrieve the complete serialized notes and attachments for a specific lead.
   */
  static async getLeadRemarks(leadId: string): Promise<LeadRemarksPayload> {
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) {
      throw new Error('Lead not found.')
    }
    return this.parseRemarks(lead.remarks)
  }

  /**
   * Adds a new note to the lead's serialized remarks payload.
   */
  static async addNote(
    leadId: string,
    noteInput: { title: string; body: string; isPinned: boolean; isInternal: boolean },
    username: string
  ): Promise<void> {
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const payload = this.parseRemarks(lead.remarks)
    const newNote: LeadNote = {
      id: crypto.randomUUID(),
      title: noteInput.title,
      body: noteInput.body,
      created_by: username,
      created_at: new Date().toISOString(),
      is_pinned: noteInput.isPinned,
      is_internal: noteInput.isInternal
    }

    payload.notes.unshift(newNote) // Newest first

    await LeadRepository.updateLead(leadId, {
      remarks: this.serializeRemarks(payload),
      updated_at: new Date().toISOString()
    })
  }

  /**
   * Deletes a note from the lead's serialized remarks payload.
   */
  static async deleteNote(leadId: string, noteId: string): Promise<void> {
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const payload = this.parseRemarks(lead.remarks)
    payload.notes = payload.notes.filter(n => n.id !== noteId)

    await LeadRepository.updateLead(leadId, {
      remarks: this.serializeRemarks(payload),
      updated_at: new Date().toISOString()
    })
  }

  /**
   * Toggles the pin status of a note.
   */
  static async togglePinNote(leadId: string, noteId: string): Promise<void> {
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const payload = this.parseRemarks(lead.remarks)
    payload.notes = payload.notes.map(n => {
      if (n.id === noteId) {
        return { ...n, is_pinned: !n.is_pinned }
      }
      return n
    })

    await LeadRepository.updateLead(leadId, {
      remarks: this.serializeRemarks(payload),
      updated_at: new Date().toISOString()
    })
  }

  /**
   * Adds a new file attachment metadata record and updates remarks.
   * storagePath is the Supabase Storage object path used for deletion.
   */
  static async addAttachment(
    leadId: string,
    attachment: { name: string; type: string; size: string; url: string; uploaded_by: string; storagePath?: string }
  ): Promise<void> {
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const payload = this.parseRemarks(lead.remarks)
    const newAttachment: LeadAttachment = {
      id: crypto.randomUUID(),
      name: attachment.name,
      type: attachment.type,
      size: attachment.size,
      uploaded_by: attachment.uploaded_by,
      uploaded_at: new Date().toISOString(),
      url: attachment.url,
      storagePath: attachment.storagePath
    }

    payload.attachments.unshift(newAttachment) // Newest first

    await LeadRepository.updateLead(leadId, {
      remarks: this.serializeRemarks(payload),
      updated_at: new Date().toISOString()
    })
  }

  /**
   * Deletes an attachment from the lead's serialized remarks payload.
   * Returns the storagePath of the deleted attachment so the Server Action
   * can remove the file from Supabase Storage.
   */
  static async deleteAttachment(leadId: string, attachmentId: string): Promise<string | undefined> {
    const lead = await LeadRepository.getLeadById(leadId)
    if (!lead) throw new Error('Lead not found.')

    const payload = this.parseRemarks(lead.remarks)
    const target = payload.attachments.find(a => a.id === attachmentId)
    const storagePath = target?.storagePath

    payload.attachments = payload.attachments.filter(a => a.id !== attachmentId)

    await LeadRepository.updateLead(leadId, {
      remarks: this.serializeRemarks(payload),
      updated_at: new Date().toISOString()
    })

    return storagePath
  }
}

export interface LeadRemarksPayload {
  user_remarks: string | null
  notes: LeadNote[]
  attachments: LeadAttachment[]
  followups?: any[]
}

export interface LeadNote {
  id: string
  title: string
  body: string
  created_by: string
  created_at: string
  is_pinned: boolean
  is_internal: boolean
}

export interface LeadAttachment {
  id: string
  name: string
  type: string
  size: string
  uploaded_by: string
  uploaded_at: string
  url: string
  storagePath?: string  // Supabase Storage object path for server-side deletion
}

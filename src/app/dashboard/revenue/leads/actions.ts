'use server'

import { revalidatePath as nextRevalidatePath } from 'next/cache'

function revalidatePath(path: string) {
  nextRevalidatePath(path)
  nextRevalidatePath('/dashboard')
  nextRevalidatePath('/dashboard/revenue/sales')
  nextRevalidatePath('/dashboard/revenue/leads')
  nextRevalidatePath('/dashboard/revenue/demo')
}
import { createClient } from '@/lib/supabase/server'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { leadValidationSchema } from '@/lib/validation/lead.schema'
import { LeadService } from '@/services/LeadService'
import { LEAD_STATUS_VALUES } from '@/lib/constants/leadStatus'

export interface CreateLeadInput {
  parent_name: string
  phone_number: string
  email?: string
  preferred_contact_method?: string
  lead_source: string
  marketing_campaign?: string
  priority?: string
  remarks?: string
  lead_status: string
}

export interface UpdateLeadInput {
  parent_name: string
  phone_number: string
  email?: string
  preferred_contact_method?: string
  lead_source: string
  marketing_campaign?: string
  priority?: string
  remarks?: string
  lead_status: string
}

/**
 * Server Action acting as a thin controller to create a lead.
 * Performs authentication, schema validation, and delegates business logic to LeadService.
 */
export async function createLeadAction(input: CreateLeadInput) {
  try {
    await verifyPermission('lead.create')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = leadValidationSchema.safeParse(input)
  if (!validation.success) {
    const errMsg = validation.error.issues[0]?.message || 'Invalid input data.'
    return { success: false, error: errMsg }
  }

  try {
    const performerId = await getCurrentEmployeeId()
    await LeadService.createLead(validation.data, performerId)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to update a lead.
 * Performs authentication, schema validation, and delegates business logic to LeadService.
 */
export async function updateLeadAction(
  leadId: string,
  parentId: string,
  input: UpdateLeadInput
) {
  try {
    await verifyPermission('lead.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = leadValidationSchema.safeParse(input)
  if (!validation.success) {
    const errMsg = validation.error.issues[0]?.message || 'Invalid input data.'
    return { success: false, error: errMsg }
  }

  try {
    await LeadService.updateLead(leadId, parentId, validation.data)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to delete a lead.
 * Performs authentication and delegates business logic to LeadService.
 */
export async function deleteLeadAction(leadId: string, parentId?: string) {
  try {
    await verifyPermission('lead.delete')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    await LeadService.deleteLead(leadId, parentId)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to perform bulk status updates.
 * Performs authentication and delegates business logic to LeadService.
 */
export async function bulkUpdateLeadStatusAction(leadIds: string[], status: string) {
  try {
    await verifyPermission('lead.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    await LeadService.bulkUpdateLeadStatus(leadIds, status)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to perform bulk deletions.
 * Performs authentication and delegates business logic to LeadService.
 */
export async function bulkDeleteLeadsAction(leadIds: string[]) {
  try {
    await verifyPermission('lead.delete')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    await LeadService.bulkDeleteLeads(leadIds)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action to update a single lead's status (used by inline drawer dropdown).
 * Validates against BR-033 approved status enum values before delegating to LeadService.
 */
export async function updateLeadStatusAction(leadId: string, status: string) {
  try {
    await verifyPermission('lead.update')
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unauthorized'
    return { success: false, error: errMsg }
  }

  if (!leadId || !status) {
    return { success: false, error: 'Lead ID and status are required.' }
  }

  if (!LEAD_STATUS_VALUES.includes(status as never)) {
    return { success: false, error: `Invalid status value: "${status}". Must be one of the 11 approved statuses.` }
  }

  try {
    await LeadService.updateLeadStatus(leadId, status)
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Status update failed'
    return { success: false, error: errMsg }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action to update a single lead's priority (used by inline drawer dropdown).
 * Validates priority is one of the allowed values.
 */
export async function updateLeadPriorityAction(leadId: string, priority: string | null) {
  try {
    await verifyPermission('lead.update')
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unauthorized'
    return { success: false, error: errMsg }
  }

  if (!leadId) {
    return { success: false, error: 'Lead ID is required.' }
  }

  const validPriorities = ['high', 'medium', 'low', '']
  if (priority !== null && !validPriorities.includes(priority)) {
    return { success: false, error: `Invalid priority value: "${priority}".` }
  }

  try {
    await LeadService.updateLeadPriority(leadId, priority)
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Priority update failed'
    return { success: false, error: errMsg }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to retrieve related entities.
 * Performs authentication and delegates business logic to LeadService.
 */
export async function getLeadRelationsAction(leadId: string, parentId: string) {
  try {
    await verifyPermission('lead.view')
    return await LeadService.getLeadRelations(leadId, parentId)
  } catch (err: any) {
    console.error('[actions:getLeadRelationsAction] Failed to retrieve relationships:', err.message)
    throw new Error(err.message || 'Failed to retrieve associated details.')
  }
}

/**
 * Server Action acting as a thin controller to append a note to a lead.
 * Performs authentication, payload sanity check, and delegates to LeadService.
 */
export async function addNoteAction(
  leadId: string,
  input: { title: string; body: string; isPinned: boolean; isInternal: boolean }
) {
  let user
  try {
    const res = await createClient().then(c => c.auth.getUser())
    user = res.data.user
    if (!user) throw new Error('Unauthorized session')
    await verifyPermission('lead.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }


  if (!input.title.trim() || !input.body.trim()) {
    return { success: false, error: 'Title and body are required.' }
  }

  try {
    const username = user.email || 'Sales Advisor'
    await LeadService.addNote(leadId, input, username)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to delete a note from a lead.
 * Performs authentication and delegates to LeadService.
 */
export async function deleteNoteAction(leadId: string, noteId: string) {
  try {
    await verifyPermission('lead.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    await LeadService.deleteNote(leadId, noteId)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to pin/unpin a note.
 * Performs authentication and delegates to LeadService.
 */
export async function togglePinNoteAction(leadId: string, noteId: string) {
  try {
    await verifyPermission('lead.update')
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  try {
    await LeadService.togglePinNote(leadId, noteId)
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to upload an attachment to Supabase Storage.
 * Performs authentication, uploads binary to storage bucket, and delegates metadata to LeadService.
 */
export async function uploadAttachmentAction(
  leadId: string,
  fileName: string,
  fileType: string,
  fileSize: string,
  base64Data: string
) {
  let user
  try {
    const res = await createClient().then(c => c.auth.getUser())
    user = res.data.user
    if (!user) throw new Error('Unauthorized session')
    await verifyPermission('lead.update')
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unauthorized'
    return { success: false, error: errMsg }
  }


  try {
    const supabase = await createClient()
    const buffer = Buffer.from(base64Data, 'base64')

    // 1. Build a unique storage path to avoid collisions
    const timestamp = Date.now()
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${leadId}/${timestamp}_${sanitizedName}`

    // 2. Upload file to Supabase Storage bucket
    const { error: uploadError } = await supabase.storage
      .from('lead-attachments')
      .upload(storagePath, buffer, {
        contentType: `application/${fileType}`,
        upsert: false
      })

    if (uploadError) {
      return { success: false, error: `Storage upload failed: ${uploadError.message}` }
    }

    // 3. Build public URL for preview and download
    const { data: { publicUrl } } = supabase.storage
      .from('lead-attachments')
      .getPublicUrl(storagePath)

    // 4. Register metadata inside lead remarks column via LeadService
    const username = user.email || 'Sales Advisor'
    await LeadService.addAttachment(leadId, {
      name: fileName,
      type: fileType,
      size: fileSize,
      url: publicUrl,
      storagePath,
      uploaded_by: username
    })
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Upload failed'
    return { success: false, error: errMsg }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

/**
 * Server Action acting as a thin controller to delete an attachment.
 * Removes metadata from lead remarks and deletes the file from Supabase Storage.
 */
export async function deleteAttachmentAction(leadId: string, attachmentId: string) {
  try {
    await verifyPermission('lead.update')
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unauthorized'
    return { success: false, error: errMsg }
  }

  try {
    // LeadService removes the metadata and returns the storagePath for storage cleanup
    const storagePath = await LeadService.deleteAttachment(leadId, attachmentId)

    // Remove file from Supabase Storage if we have a path
    if (storagePath) {
      const supabase = await createClient()
      const { error: removeError } = await supabase.storage
        .from('lead-attachments')
        .remove([storagePath])
      if (removeError) {
        console.error('[actions:deleteAttachmentAction] Storage removal failed:', removeError.message)
        // Non-fatal — metadata is already removed. Log but do not fail the action.
      }
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Delete failed'
    return { success: false, error: errMsg }
  }

  revalidatePath('/dashboard/revenue/leads')
  return { success: true }
}

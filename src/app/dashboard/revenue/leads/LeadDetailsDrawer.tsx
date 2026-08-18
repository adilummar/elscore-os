'use client'

import * as React from 'react'
import {
  Mail,
  Phone,
  User,
  Clock,
  AlertCircle,
  Bookmark,
  Calendar,
  DollarSign,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronUp,
  FileText,
  Paperclip,
  GraduationCap,
  Plus,
  CheckCircle2,
  Pin,
  Search,
  Filter,
  Upload,
  Download,
  Eye,
  Activity,
  UserCheck,
  MessageSquare,
  RefreshCw
} from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Divider } from '@/components/ui/Divider'
import { Avatar } from '@/components/ui/Avatar'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import type { Lead } from '@/repositories/LeadRepository'
import type { RawStudent } from '@/repositories/StudentRepository'
import type { RawDemo } from '@/repositories/DemoRepository'
import type { RawAdmission } from '@/repositories/AdmissionRepository'
import type { RawPayment } from '@/repositories/PaymentRepository'
import { LeadStatus } from '@/lib/constants/leadStatus'
import { getLeadStatusVariant, getLeadPriorityVariant } from '@/lib/leadUtils'
import {
  getLeadRelationsAction,
  deleteLeadAction,
  addNoteAction,
  deleteNoteAction,
  togglePinNoteAction,
  uploadAttachmentAction,
  deleteAttachmentAction,
  updateLeadStatusAction,
  updateLeadPriorityAction
} from './actions'
import { useToast } from '@/components/ui/Toast'

export interface LeadDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  lead: Lead | null
  onLeadDeleted?: (leadId: string) => void
  onOpenEditLead?: (lead: Lead) => void
}

// Client-side remarks parser
interface LeadNote {
  id: string
  title: string
  body: string
  created_by: string
  created_at: string
  is_pinned: boolean
  is_internal: boolean
}

interface LeadAttachment {
  id: string
  name: string
  type: string
  size: string
  uploaded_by: string
  uploaded_at: string
  url: string
}

function parseLeadRemarks(remarks: string | null): {
  user_remarks: string | null
  notes: LeadNote[]
  attachments: LeadAttachment[]
} {
  if (!remarks) return { user_remarks: null, notes: [], attachments: [] }
  const clean = remarks.trim()
  if (!clean.startsWith('{')) return { user_remarks: clean, notes: [], attachments: [] }
  try {
    const parsed = JSON.parse(clean)
    return {
      user_remarks: parsed.user_remarks || null,
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      attachments: Array.isArray(parsed.attachments) ? parsed.attachments : []
    }
  } catch {
    return { user_remarks: clean, notes: [], attachments: [] }
  }
}

const STORAGE_KEY = 'elscore_lead_drawer_sections'

export function LeadDetailsDrawer({
  isOpen,
  onClose,
  lead,
  onLeadDeleted,
  onOpenEditLead
}: LeadDetailsDrawerProps) {
  const toast = useToast()
  // Session storage state for collapsible sections
  const [collapsedSections, setCollapsedSections] = React.useState<Record<string, boolean>>(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          return JSON.parse(stored)
        } catch {}
      }
    }
    return {
      summary: false,
      parent: false,
      student: false,
      timeline: false,
      status: false,
      staff: false,
      demo: false,
      payments: false,
      notes: false,
      attachments: false,
      audit: true // Collapsed by default
    }
  })

  const toggleSection = (section: string) => {
    setCollapsedSections(prev => {
      const next = { ...prev, [section]: !prev[section] }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  // Relations state
  const [relations, setRelations] = React.useState<{
    students: RawStudent[]
    demos: RawDemo[]
    admissions: RawAdmission[]
    payments: RawPayment[]
  } | null>(null)

  const [isRelationsLoading, setIsRelationsLoading] = React.useState(false)
  const [relationsError, setRelationsError] = React.useState<string | null>(null)

  // Lazy load related tables
  React.useEffect(() => {
    if (!isOpen || !lead) {
      setRelations(null)
      return
    }

    const loadRelations = async () => {
      setIsRelationsLoading(true)
      setRelationsError(null)
      try {
        const data = await getLeadRelationsAction(lead.lead_id, lead.parent_id)
        setRelations(data)
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Failed to load associated records.'
        setRelationsError(errMsg)
      } finally {
        setIsRelationsLoading(false)
      }
    }

    loadRelations()
  }, [lead, isOpen])

  // Deletion confirm states
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  // Notes state
  const [noteTitle, setNoteTitle] = React.useState('')
  const [noteBody, setNoteBody] = React.useState('')
  const [noteIsPinned, setNoteIsPinned] = React.useState(false)
  const [noteIsInternal, setNoteIsInternal] = React.useState(true)
  const [noteSearch, setNoteSearch] = React.useState('')
  const [noteFilter, setNoteFilter] = React.useState('all')
  const [isSavingNote, setIsSavingNote] = React.useState(false)
  const [noteDeleteId, setNoteDeleteId] = React.useState<string | null>(null)

  // Attachments state
  const [isUploading, setIsUploading] = React.useState(false)
  const [attachmentDeleteId, setAttachmentDeleteId] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  // Inline status/priority update state
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false)
  const [isUpdatingPriority, setIsUpdatingPriority] = React.useState(false)
  const [inlineUpdateError, setInlineUpdateError] = React.useState<string | null>(null)

  const parsedRemarks = React.useMemo(() => {
    return parseLeadRemarks(lead ? lead.remarks : null)
  }, [lead])

  // Dialog triggers
  const handleDeleteLead = async () => {
    if (!lead) return
    setIsDeleting(true)
    try {
      const res = await deleteLeadAction(lead.lead_id, lead.parent_id)
      if (res.success) {
        if (onLeadDeleted) onLeadDeleted(lead.lead_id)
        onClose()
      } else {
        toast.error('Deletion Failed', res.error || 'Failed to delete lead')
      }
    } catch (err: any) {
      toast.error('Deletion Error', err.message || 'An error occurred during deletion.')
    } finally {
      setIsDeleting(false)
      setIsConfirmOpen(false)
    }
  }

  // Format Helpers
  const formatDate = (val: string | Date | null) => {
    if (!val) return '—'
    return new Date(val).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDateTime = (val: string | Date | null) => {
    if (!val) return '—'
    return new Date(val).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Notes actions
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !noteTitle.trim() || !noteBody.trim()) return

    setIsSavingNote(true)
    try {
      const res = await addNoteAction(lead.lead_id, {
        title: noteTitle,
        body: noteBody,
        isPinned: noteIsPinned,
        isInternal: noteIsInternal
      })
      if (res.success) {
        toast.success('Note Added', 'Your note has been successfully saved.')
        setNoteTitle('')
        setNoteBody('')
        setNoteIsPinned(false)
        setNoteIsInternal(true)
      } else {
        toast.error('Save Failed', res.error || 'Failed to save note')
      }
    } catch (err: any) {
      toast.error('Save Error', err.message || 'An error occurred while saving the note.')
    } finally {
      setIsSavingNote(false)
    }
  }

  const handleTogglePin = async (noteId: string) => {
    if (!lead) return
    try {
      const res = await togglePinNoteAction(lead.lead_id, noteId)
      if (res.success) {
        toast.success('Note Pin Updated', 'Note pin status toggled successfully.')
      } else {
        toast.error('Pin Toggle Failed', res.error || 'Failed to toggle pin state')
      }
    } catch (err: any) {
      toast.error('Pin Toggle Error', err.message || 'An error occurred while toggling pin status.')
    }
  }

  const handleDeleteNote = async () => {
    if (!lead || !noteDeleteId) return
    try {
      const res = await deleteNoteAction(lead.lead_id, noteDeleteId)
      if (res.success) {
        toast.success('Note Deleted', 'The note has been successfully removed.')
      } else {
        toast.error('Delete Failed', res.error || 'Failed to delete note')
      }
    } catch (err: any) {
      toast.error('Delete Error', err.message || 'An error occurred while deleting the note.')
    } finally {
      setNoteDeleteId(null)
    }
  }

  // File Upload Helper
  const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'text/csv',
    'audio/mpeg', 'audio/wav', 'audio/ogg'
  ])
  const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!lead || !e.target.files || e.target.files.length === 0) return
    const file = e.target.files[0]

    // BUG-003 fix: Validate MIME type
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      toast.error(
        'Invalid File Type',
        'Only images, PDFs, Word, Excel, plain text, CSV, and audio files are supported.'
      )
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // BUG-003 fix: Enforce 10 MB size limit
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(
        'File Too Large',
        `Maximum allowed file size is 10 MB. Selected file is ${formatBytes(file.size)}.`
      )
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setIsUploading(true)

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const res = (reader.result as string).split(',')[1]
          if (res) resolve(res)
          else reject(new Error('Failed to parse file data.'))
        }
        reader.onerror = () => reject(reader.error || new Error('File reading failed.'))
        reader.readAsDataURL(file)
      })

      const fileType = file.type.split('/')[1] || 'document'
      const sizeString = formatBytes(file.size)

      const res = await uploadAttachmentAction(
        lead.lead_id,
        file.name,
        fileType,
        sizeString,
        base64
      )

      if (res.success) {
        toast.success('Upload Successful', `File "${file.name}" uploaded successfully.`)
      } else {
        toast.error('Upload Failed', res.error || 'Failed to upload attachment')
      }
    } catch (err: any) {
      toast.error('Upload Error', err.message || 'An error occurred during file upload.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDeleteAttachment = async () => {
    if (!lead || !attachmentDeleteId) return
    try {
      const res = await deleteAttachmentAction(lead.lead_id, attachmentDeleteId)
      if (res.success) {
        toast.success('Attachment Removed', 'The file has been successfully deleted.')
      } else {
        toast.error('Removal Failed', res.error || 'Failed to delete file')
      }
    } catch (err: any) {
      toast.error('Removal Error', err.message || 'An error occurred during file removal.')
    } finally {
      setAttachmentDeleteId(null)
    }
  }

  // Unified calculated chronological timeline
  const timelineItems = React.useMemo(() => {
    const items: Array<{
      id: string
      time: string | Date
      user: string
      description: string
      icon: React.ReactNode
      type: string
    }> = []

    if (!lead) return items

    // 1. Lead Created
    items.push({
      id: `lead-created-${lead.lead_id}`,
      time: lead.created_at,
      user: lead.created_by || 'System',
      description: `Lead registered under lead number ${lead.lead_no}. Status: ${lead.lead_status}`,
      icon: <Plus className="text-success" size={14} />,
      type: 'Lead Created'
    })

    // 2. Status Changed (Calculated if updated)
    if (lead.updated_at !== lead.created_at) {
      items.push({
        id: `status-changed-${lead.lead_id}`,
        time: lead.updated_at,
        user: lead.updated_by || 'Staff',
        description: `Lead profile details sync. Current status: ${lead.lead_status}`,
        icon: <RefreshCw className="text-accent" size={14} />,
        type: 'Status Changed'
      })
    }

    // 3. Lead Notes
    parsedRemarks.notes.forEach(n => {
      items.push({
        id: `note-${n.id}`,
        time: n.created_at,
        user: n.created_by,
        description: `Added Note: "${n.title}" (${n.is_internal ? 'Internal' : 'Public'})`,
        icon: <FileText className="text-warning" size={14} />,
        type: 'Note'
      })
    })

    // 4. Attachments
    parsedRemarks.attachments.forEach(a => {
      items.push({
        id: `attachment-${a.id}`,
        time: a.uploaded_at,
        user: a.uploaded_by,
        description: `Uploaded file: ${a.name} (${a.size})`,
        icon: <Paperclip className="text-info" size={14} />,
        type: 'Attachment'
      })
    })

    // 5. Demos
    if (relations?.demos) {
      relations.demos.forEach(d => {
        items.push({
          id: `demo-scheduled-${d.demo_id}`,
          time: d.created_at,
          user: d.created_by || 'System',
          description: `Demo scheduled for ${d.subject} on ${formatDate(d.demo_date)} at ${d.demo_time}`,
          icon: <Calendar className="text-accent" size={14} />,
          type: 'Demo Scheduled'
        })
        if (d.attendance) {
          items.push({
            id: `demo-completed-${d.demo_id}`,
            time: d.updated_at || d.demo_date,
            user: d.updated_by || 'Tutor',
            description: `Demo completed. Tutor evaluation: ${d.attendance}. Outcome: ${d.demo_status}`,
            icon: <CheckCircle2 className="text-success" size={14} />,
            type: 'Demo Completed'
          })
        }
      })
    }

    // 6. Admissions
    if (relations?.admissions) {
      relations.admissions.forEach(a => {
        items.push({
          id: `admission-${a.admission_id}`,
          time: a.created_at,
          user: a.created_by || 'Registrar',
          description: `Student converted to Admission profile (${a.admission_no}) at hourly rate ${a.currency} ${a.hourly_rate}`,
          icon: <GraduationCap className="text-success" size={14} />,
          type: 'Admission'
        })
      })
    }

    // 7. Payments
    if (relations?.payments) {
      relations.payments.forEach(p => {
        items.push({
          id: `payment-${p.payment_id}`,
          time: p.payment_date,
          user: p.created_by || 'Finance',
          description: `Payment received: ${p.currency} ${p.amount_paid} via ${p.payment_method}. (Ref: ${p.payment_no})`,
          icon: <DollarSign className="text-success" size={14} />,
          type: 'Payment'
        })
      })
    }

    // Sort newest first
    return items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
  }, [lead, relations, parsedRemarks])

  // Filtered Notes
  const filteredNotes = React.useMemo(() => {
    return parsedRemarks.notes
      .filter(n => {
        const matchesSearch =
          n.title.toLowerCase().includes(noteSearch.toLowerCase()) ||
          n.body.toLowerCase().includes(noteSearch.toLowerCase())
        const matchesFilter =
          noteFilter === 'all' ||
          (noteFilter === 'pinned' && n.is_pinned) ||
          (noteFilter === 'internal' && n.is_internal) ||
          (noteFilter === 'public' && !n.is_internal)
        return matchesSearch && matchesFilter
      })
      .sort((a, b) => {
        // Pinned first, then newest first
        if (a.is_pinned && !b.is_pinned) return -1
        if (!a.is_pinned && b.is_pinned) return 1
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      })
  }, [parsedRemarks.notes, noteSearch, noteFilter])

  // Reusable collapsible wrapper
  const CollapsibleSection = ({
    id,
    title,
    icon,
    children
  }: {
    id: string
    title: string
    icon: React.ReactNode
    children: React.ReactNode
  }) => {
    const isCollapsed = collapsedSections[id]
    return (
      <Card className="border border-border-color/60 shadow-xs">
        <div
          className="px-4 py-3 flex items-center justify-between cursor-pointer select-none bg-surface-2 hover:bg-surface-3 transition-colors border-b border-border-color/40 rounded-t-lg"
          onClick={() => toggleSection(id)}
        >
          <div className="flex items-center gap-2 text-xs font-bold text-text">
            {icon}
            <span>{title}</span>
          </div>
          {isCollapsed ? (
            <ChevronDown size={14} className="text-text-muted" />
          ) : (
            <ChevronUp size={14} className="text-text-muted" />
          )}
        </div>
        {!isCollapsed && <CardContent className="pt-3 pb-4 select-text text-xs">{children}</CardContent>}
      </Card>
    )
  }

  // Footer Actions
  const drawerFooter = lead ? (
    <div className="flex items-center justify-between w-full pt-1 select-none">
      <Button
        variant="danger"
        size="sm"
        className="gap-1.5"
        onClick={() => setIsConfirmOpen(true)}
        isLoading={isDeleting}
      >
        <Trash2 size={14} />
        <span>Delete Lead</span>
      </Button>

      <Button
        variant="primary"
        size="sm"
        className="gap-1.5"
        onClick={() => onOpenEditLead && onOpenEditLead(lead)}
      >
        <Edit2 size={14} />
        <span>Edit Details</span>
      </Button>
    </div>
  ) : null

  // Sticky Header Actions
  const handleScrollToNotes = () => {
    // Open notes section if collapsed
    if (collapsedSections['notes']) {
      toggleSection('notes')
    }
    setTimeout(() => {
      const element = document.getElementById('notes-section-container')
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 150)
  }

  const handleMarkFollowup = () => {
    toast.info('Follow-up Calendar Pipeline', 'Follow-up schedule module is configured in the sales calendar pipeline.')
  }

  const handleConvertAdmission = () => {
    toast.info('Admission Conversion', 'Convert to Admission workflow handles initial package hour validations on registration page.')
  }

  const handleScheduleDemo = () => {
    toast.info('Demo Scheduling Module', 'Tutor demo scheduling is coordinated in Sprint 2B demo management module.')
  }

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title={lead ? `Opportunity: ${lead.lead_no}` : 'Lead Details'}
        description="Enterprise operational leads portfolio tracking client journey, interactions, and billing statuses."
        footer={drawerFooter}
      >
        {!lead ? (
          <div className="text-center p-8 text-xs text-text-muted flex flex-col items-center justify-center gap-1.5 select-none">
            <AlertCircle size={22} className="text-text-subtle" />
            <span>No opportunity profile selected.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-5 select-text pb-6">
            
            {/* STICKY HEADER METRICS CARD */}
            <Card className="border-accent/30 bg-accent/4">
              <CardContent className="p-3 text-xs flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                    <span className="text-[10px] text-text-subtle font-bold uppercase">Opportunity ID</span>
                    <span className="font-mono font-bold text-text text-sm">{lead.lead_id}</span>
                  </div>
                  {/* Inline Status Dropdown */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <select
                      id="inline-lead-status"
                      aria-label="Update lead status"
                      value={lead.lead_status}
                      disabled={isUpdatingStatus}
                      onChange={async e => {
                        const newStatus = e.target.value
                        setIsUpdatingStatus(true)
                        setInlineUpdateError(null)
                        const res = await updateLeadStatusAction(lead.lead_id, newStatus)
                        if (res.success) {
                          toast.success('Status Updated', `Lead status set to "${newStatus}".`)
                        } else {
                          setInlineUpdateError(res.error || 'Status update failed')
                        }
                        setIsUpdatingStatus(false)
                      }}
                      className="text-[10px] font-bold bg-surface-3 border border-border-color rounded-md px-2 py-1 cursor-pointer text-text outline-none focus:border-accent disabled:opacity-50 disabled:cursor-wait"
                    >
                      {Object.values(LeadStatus).map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {/* Inline Priority Dropdown */}
                    <select
                      id="inline-lead-priority"
                      aria-label="Update lead priority"
                      value={(lead.priority || '').toLowerCase()}
                      disabled={isUpdatingPriority}
                      onChange={async e => {
                        const newPriority = e.target.value || null
                        setIsUpdatingPriority(true)
                        setInlineUpdateError(null)
                        const res = await updateLeadPriorityAction(lead.lead_id, newPriority)
                        if (res.success) {
                          toast.success('Priority Updated', newPriority ? `Lead priority set to "${newPriority}".` : 'Lead priority cleared.')
                        } else {
                          setInlineUpdateError(res.error || 'Priority update failed')
                        }
                        setIsUpdatingPriority(false)
                      }}
                      className="text-[10px] font-bold bg-surface-3 border border-border-color rounded-md px-2 py-1 cursor-pointer text-text outline-none focus:border-accent disabled:opacity-50 disabled:cursor-wait"
                    >
                      <option value="">— Priority —</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    {/* Inline update error indicator */}
                    {inlineUpdateError && (
                      <span className="text-[9px] text-error font-semibold">{inlineUpdateError}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5 border-t border-border-color/30 pt-2.5">
                  <div>
                    <span className="text-[10px] font-bold text-text-subtle uppercase block">Inquiry Date</span>
                    <span className="font-semibold text-text mt-0.5 block">{formatDateTime(lead.created_at)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-text-subtle uppercase block">Sales Counsellor</span>
                    <span className="font-semibold text-text mt-0.5 block">
                      {lead.assigned_sales_id ? `Advisor: ${lead.assigned_sales_id}` : 'Unassigned rep'}
                    </span>
                  </div>
                </div>

                {/* Sticky Header Action Buttons */}
                <div className="flex flex-wrap gap-1.5 border-t border-border-color/30 pt-2.5 select-none">
                  <Button variant="ghost" size="sm" onClick={() => onOpenEditLead && onOpenEditLead(lead)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleScheduleDemo}>
                    Schedule Demo
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleScrollToNotes}>
                    Add Note
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleMarkFollowup}>
                    Mark Follow-up
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleConvertAdmission}>
                    Convert
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* COLLAPSIBLE 1: Lead Summary */}
            <CollapsibleSection id="summary" title="Lead Summary" icon={<Bookmark size={14} className="text-accent" />}>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase block">Inquiry Source</span>
                  <span className="font-semibold text-text mt-0.5 block">{lead.lead_source || '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase block">Marketing Campaign</span>
                  <span className="font-semibold text-text mt-0.5 block">{lead.marketing_campaign || '—'}</span>
                </div>
              </div>
              {parsedRemarks.user_remarks && (
                <>
                  <Divider className="my-2.5" />
                  <div>
                    <span className="text-[10px] font-bold text-text-subtle uppercase block">Opportunity Remarks</span>
                    <p className="text-text-muted mt-1 select-text leading-relaxed m-0">{parsedRemarks.user_remarks}</p>
                  </div>
                </>
              )}
            </CollapsibleSection>

            {/* COLLAPSIBLE 2: Parent Information */}
            <CollapsibleSection id="parent" title="Parent Information" icon={<User size={14} className="text-accent" />}>
              {(lead as any).parent ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar initials={(lead as any).parent.parent_name} alt={(lead as any).parent.parent_name} size="sm" className="h-8 w-8 text-[10px]" />
                    <div>
                      <h4 className="font-bold text-text m-0">{(lead as any).parent.parent_name}</h4>
                      <span className="text-[10px] text-text-subtle block">Guardian Reference: {(lead as any).parent.parent_no}</span>
                    </div>
                  </div>
                  <Divider className="my-0.5" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-text">
                      <Phone size={12} className="text-text-subtle shrink-0" />
                      <span className="font-semibold">{(lead as any).parent.phone_number}</span>
                    </div>
                    {(lead as any).parent.email && (
                      <div className="flex items-center gap-2 text-text col-span-2">
                        <Mail size={12} className="text-text-subtle shrink-0" />
                        <span className="font-semibold">{(lead as any).parent.email}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] text-text-subtle block uppercase font-bold">Country</span>
                      <span className="font-semibold">{(lead as any).parent.country}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-subtle block uppercase font-bold">Contact Channel</span>
                      <span className="font-semibold">{(lead as any).parent.preferred_contact_method}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-text-muted italic">No parent profile linked.</div>
              )}
            </CollapsibleSection>

            {/* COLLAPSIBLE 3: Student Information */}
            <CollapsibleSection id="student" title="Student Information" icon={<User size={14} className="text-accent" />}>
              {isRelationsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : relationsError ? (
                <Alert variant="danger" title="Fetch Error">{relationsError}</Alert>
              ) : relations && relations.students.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {relations.students.map((st: RawStudent) => (
                    <div key={st.student_id} className="p-2.5 bg-surface-2 border border-border-color/50 rounded-lg flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-text">{st.student_name}</span>
                        <Badge variant="neutral">{st.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-text-muted mt-1.5 border-t border-border-color/20 pt-1.5">
                        <div>
                          <span className="block text-text-subtle">Student Number</span>
                          <span className="font-semibold text-text">{st.student_no}</span>
                        </div>
                        <div>
                          <span className="block text-text-subtle">Language preference</span>
                          <span className="font-semibold text-text">{st.language_id || 'English'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-text-muted italic leading-relaxed">
                  No student records found under this opportunity guardian profile.
                </div>
              )}
            </CollapsibleSection>

            {/* COLLAPSIBLE 4: Lead Journey (Timeline) */}
            <CollapsibleSection id="timeline" title="Lead Journey" icon={<Activity size={14} className="text-accent" />}>
              {timelineItems.length === 0 ? (
                <div className="text-text-muted italic text-center py-2">No activity logs recorded.</div>
              ) : (
                <div className="flex flex-col gap-4 relative pl-4 border-l border-border-color/60 ml-1.5 pt-1 select-none">
                  {timelineItems.map(item => (
                    <div key={item.id} className="relative">
                      <span className="absolute -left-5.5 top-0.5 h-2.5 w-2.5 rounded-full bg-surface-3 border border-border-color/80 flex items-center justify-center ring-4 ring-bg">
                        {item.icon}
                      </span>
                      <div className="flex flex-col">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-text text-xs">{item.type}</span>
                          <span className="text-[9px] text-text-subtle">{formatDateTime(item.time)}</span>
                        </div>
                        <p className="text-[10px] text-text-muted m-0 mt-0.5 leading-relaxed">{item.description}</p>
                        <span className="text-[9px] text-text-subtle mt-0.5">By: {item.user}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CollapsibleSection>

            {/* COLLAPSIBLE 5: Current Status */}
            <CollapsibleSection id="status" title="Current Status" icon={<Clock size={14} className="text-accent" />}>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase block">Last Contact Date</span>
                  <span className="font-semibold text-text mt-0.5 block">{formatDate(lead.last_contact_date)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase block">Next Follow-up Date</span>
                  <span className="font-semibold text-text mt-0.5 block">{formatDate(lead.next_followup_date)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase block">First Response Delay</span>
                  <span className="font-semibold text-text mt-0.5 block">{formatDateTime(lead.first_response_at)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase block">Qualification Flag</span>
                  <span className="font-semibold text-text mt-0.5 block uppercase">{lead.qualification_status}</span>
                </div>
              </div>
            </CollapsibleSection>

            {/* COLLAPSIBLE 6: Assigned Staff */}
            <CollapsibleSection id="staff" title="Assigned Staff" icon={<UserCheck size={14} className="text-accent" />}>
              <div className="flex items-center gap-3">
                <Avatar initials={lead.assigned_sales_id || 'SA'} alt="Sales Rep" size="sm" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-bold text-text">{lead.assigned_sales_id || 'Representative Unassigned'}</span>
                  <span className="text-[10px] text-text-subtle">Assigned Counselor Role</span>
                </div>
              </div>
            </CollapsibleSection>

            {/* COLLAPSIBLE 7: Demo Information */}
            <CollapsibleSection id="demo" title="Demo Information" icon={<Calendar size={14} className="text-accent" />}>
              {isRelationsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : relationsError ? (
                <Alert variant="danger" title="Fetch Error">{relationsError}</Alert>
              ) : relations && relations.demos.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {relations.demos.map((d: RawDemo) => (
                    <div key={d.demo_id} className="p-2.5 bg-surface-2 border border-border-color/50 rounded-lg flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-text">{d.subject} Trial Demo</span>
                        <Badge variant={d.demo_status === 'scheduled' ? 'info' : 'success'}>
                          {d.demo_status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-text-muted border-t border-border-color/20 pt-1.5">
                        <div>
                          <span className="block text-text-subtle">Date & Time</span>
                          <span className="font-semibold text-text">{formatDate(d.demo_date)} • {d.demo_time}</span>
                        </div>
                        <div>
                          <span className="block text-text-subtle">Tutor</span>
                          <span className="font-semibold text-text">{d.tutor_id || 'Unassigned'}</span>
                        </div>
                        <div>
                          <span className="block text-text-subtle">Outcome Summary</span>
                          <span className="font-semibold text-text">{d.roadmap || 'Pending evaluative roadmap'}</span>
                        </div>
                        <div>
                          <span className="block text-text-subtle">Verification Status</span>
                          <span className="font-semibold text-text">Checked: {d.attendance || 'No'}</span>
                        </div>
                      </div>
                      {d.meeting_link && (
                        <a
                          href={d.meeting_link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-accent font-bold hover:underline select-none mt-1"
                        >
                          Join meeting link
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-text-muted italic leading-relaxed">
                  No trial demos scheduled for this opportunity guardian client.
                </div>
              )}
            </CollapsibleSection>

            {/* COLLAPSIBLE 8: Payment Summary */}
            <CollapsibleSection id="payments" title="Payment Summary" icon={<DollarSign size={14} className="text-accent" />}>
              {isRelationsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : relationsError ? (
                <Alert variant="danger" title="Fetch Error">{relationsError}</Alert>
              ) : relations && (relations.admissions.length > 0 || relations.payments.length > 0) ? (
                <div className="flex flex-col gap-3">
                  <div className="p-3 bg-surface-2 border border-border-color/50 rounded-lg flex flex-col gap-2">
                    <h4 className="font-bold text-text m-0 text-xs uppercase text-text-subtle tracking-wider">Balance Summary</h4>
                    <div className="grid grid-cols-3 gap-2 text-center mt-1 border-t border-border-color/10 pt-2">
                      {(() => {
                        // Determine the currency from the first admission, fallback to AED
                        const currency = relations.admissions[0]?.currency || 'AED'
                        // Outstanding: sum of total_amount on admissions that are not fully paid
                        const outstanding = relations.admissions
                          .filter(a => a.payment_status !== 'paid')
                          .reduce((acc, a) => acc + Number(a.total_amount), 0)
                        // Collected: sum of all received payment amounts
                        const collected = relations.payments
                          .reduce((acc, p) => acc + Number(p.amount_paid), 0)
                        // Pending Approval: sum of payment amounts currently in pending status
                        const pendingApproval = relations.payments
                          .filter(p => p.payment_status === 'pending')
                          .reduce((acc, p) => acc + Number(p.amount_paid), 0)
                        return (
                          <>
                            <div>
                              <span className="text-[10px] text-text-subtle block uppercase font-bold">Outstanding</span>
                              <span className="font-black text-error text-xs">
                                {currency} {outstanding.toFixed(2)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-text-subtle block uppercase font-bold">Collected</span>
                              <span className="font-black text-success text-xs">
                                {currency} {collected.toFixed(2)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-text-subtle block uppercase font-bold">Pending Approval</span>
                              <span className="font-black text-warning text-xs">
                                {currency} {pendingApproval.toFixed(2)}
                              </span>
                            </div>
                          </>
                        )
                      })()}
                    </div>
                  </div>

                  {relations.admissions.length > 0 && (
                    <div className="flex flex-col gap-1.5 mt-1">
                      <span className="font-bold text-text-subtle text-[10px] uppercase">Active Invoices</span>
                      {relations.admissions.map(a => (
                        <div key={a.admission_id} className="p-2 bg-surface border border-border-color/40 rounded-lg flex items-center justify-between text-[11px]">
                          <div>
                            <span className="font-bold block">{a.admission_no}</span>
                            <span className="text-[9px] text-text-subtle">Rate: {a.currency} {a.hourly_rate}/hr</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold block">{a.currency} {a.total_amount}</span>
                            <Badge variant={a.payment_status === 'paid' ? 'success' : 'warning'} className="text-[8px] px-1 py-0 scale-90">
                              {a.payment_status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {relations.payments.length > 0 && (
                    <div className="flex flex-col gap-1.5 mt-2">
                      <span className="font-bold text-text-subtle text-[10px] uppercase">Payment History</span>
                      {relations.payments.map(p => (
                        <div key={p.payment_id} className="p-2 bg-surface border border-border-color/40 rounded-lg flex items-center justify-between text-[11px]">
                          <div>
                            <span className="font-bold block font-mono">{p.payment_no}</span>
                            <span className="text-[9px] text-text-subtle">{formatDate(p.payment_date)} • {p.payment_method}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-success block">{p.currency} {p.amount_paid}</span>
                            <span className="text-[8px] text-text-subtle uppercase">{p.payment_type}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-text-muted italic leading-relaxed">
                  No payment invoices or receipts recorded for this customer profile.
                </div>
              )}
            </CollapsibleSection>

            {/* COLLAPSIBLE 9: Notes System */}
            <div id="notes-section-container">
              <CollapsibleSection id="notes" title="Notes Management" icon={<FileText size={14} className="text-accent" />}>
                <div className="flex flex-col gap-3">
                  
                  {/* Note search and filters */}
                  <div className="flex gap-2 items-center select-none">
                    <div className="relative flex-1">
                      <Input
                        placeholder="Search notes..."
                        value={noteSearch}
                        onChange={e => setNoteSearch(e.target.value)}
                        className="pl-7 pr-2.5 h-8 text-[11px]"
                      />
                      <Search size={12} className="absolute left-2.5 top-2.5 text-text-subtle" />
                    </div>
                    <div className="w-28 shrink-0">
                      <Select
                        value={noteFilter}
                        onChange={e => setNoteFilter(e.target.value)}
                        className="h-8 text-[11px]"
                      >
                        <option value="all">All Notes</option>
                        <option value="pinned">Pinned</option>
                        <option value="internal">Internal</option>
                        <option value="public">Public</option>
                      </Select>
                    </div>
                  </div>

                  {/* List Notes */}
                  {filteredNotes.length === 0 ? (
                    <div className="text-center py-4 bg-surface-2/40 border border-dashed border-border-color rounded-lg text-text-subtle font-medium italic text-[11px]">
                      No notes matched the filters.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
                      {filteredNotes.map(n => (
                        <div
                          key={n.id}
                          className={`p-2.5 border rounded-lg flex flex-col gap-1.5 transition-colors relative ${n.is_pinned ? 'bg-accent/4 border-accent/40' : 'bg-surface-2 border-border-color/40'}`}
                        >
                          <div className="flex items-start justify-between pr-14">
                            <h5 className="font-bold text-text m-0 text-xs flex items-center gap-1">
                              {n.is_pinned && <Pin size={10} className="text-accent fill-accent" />}
                              <span>{n.title}</span>
                            </h5>
                            <span className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-bold scale-90 ${n.is_internal ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success'}`}>
                              {n.is_internal ? 'Internal' : 'Public'}
                            </span>
                          </div>
                          <p className="m-0 text-text-muted text-[11px] leading-relaxed whitespace-pre-wrap">{n.body}</p>
                          <div className="flex items-center justify-between text-[9px] text-text-subtle mt-1.5 border-t border-border-color/20 pt-1.5">
                            <span>{formatDateTime(n.created_at)} • {n.created_by}</span>
                            <div className="flex items-center gap-2 select-none">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0.5 text-text-subtle hover:text-accent h-auto min-w-0"
                                onClick={() => handleTogglePin(n.id)}
                                title={n.is_pinned ? 'Unpin Note' : 'Pin Note'}
                              >
                                <Pin size={10} className={n.is_pinned ? 'fill-accent' : ''} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0.5 text-text-subtle hover:text-error h-auto min-w-0"
                                onClick={() => setNoteDeleteId(n.id)}
                                title="Delete Note"
                              >
                                <Trash2 size={10} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Note Form */}
                  <form onSubmit={handleAddNote} className="flex flex-col gap-2.5 border-t border-border-color/20 pt-3">
                    <span className="font-bold text-text text-[11px] uppercase tracking-wider block">Add New Note</span>
                    <Input
                      placeholder="Note Title..."
                      value={noteTitle}
                      onChange={e => setNoteTitle(e.target.value)}
                      required
                      className="h-8 text-[11px]"
                    />
                    <Textarea
                      placeholder="Type details body text..."
                      value={noteBody}
                      onChange={e => setNoteBody(e.target.value)}
                      required
                      className="min-h-16 text-[11px]"
                    />
                    <div className="flex items-center justify-between select-none">
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
                          <input
                            type="checkbox"
                            checked={noteIsPinned}
                            onChange={e => setNoteIsPinned(e.target.checked)}
                            className="rounded border-border-color"
                          />
                          <span>Pin note</span>
                        </label>
                        <label className="flex items-center gap-1 text-[10px] text-text-muted cursor-pointer">
                          <input
                            type="checkbox"
                            checked={noteIsInternal}
                            onChange={e => setNoteIsInternal(e.target.checked)}
                            className="rounded border-border-color"
                          />
                          <span>Internal log</span>
                        </label>
                      </div>
                      <Button variant="primary" size="sm" type="submit" isLoading={isSavingNote}>
                        Save Note
                      </Button>
                    </div>
                  </form>
                </div>
              </CollapsibleSection>
            </div>

            {/* COLLAPSIBLE 10: Attachments System */}
            <CollapsibleSection id="attachments" title="Attachments" icon={<Paperclip size={14} className="text-accent" />}>
              <div className="flex flex-col gap-3">
                {/* Upload bar */}
                <div className="flex gap-2 items-center select-none">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleUploadFile}
                    accept=".pdf,image/*,audio/*,.doc,.docx"
                    className="hidden"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full border border-dashed border-border-color hover:bg-surface-3 text-[11px] h-8 flex items-center justify-center gap-1.5"
                    onClick={() => fileInputRef.current?.click()}
                    isLoading={isUploading}
                  >
                    <Upload size={12} />
                    <span>Upload PDF, Image, Audio or Doc...</span>
                  </Button>
                </div>

                {/* List Attachments */}
                {parsedRemarks.attachments.length === 0 ? (
                  <div className="text-center py-4 bg-surface-2/40 border border-dashed border-border-color rounded-lg text-text-subtle font-medium italic text-[11px]">
                    No file attachments uploaded.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {parsedRemarks.attachments.map(a => (
                      <div
                        key={a.id}
                        className="p-2.5 bg-surface-2 border border-border-color/40 rounded-lg flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <Paperclip size={14} className="text-text-subtle shrink-0" />
                            <span className="font-bold text-text truncate text-xs" title={a.name}>
                              {a.name}
                            </span>
                          </div>
                          <span className="text-[9px] text-text-subtle shrink-0 font-bold uppercase">{a.type}</span>
                        </div>

                        {/* Audio Previewer */}
                        {a.type.toLowerCase() === 'audio' && (
                          <div className="bg-surface-3 p-1 rounded select-none mt-0.5">
                            <audio src={a.url} controls className="w-full h-8 scale-95" />
                          </div>
                        )}

                        {/* Image Previewer */}
                        {['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(a.type.toLowerCase()) && (
                          <div className="border border-border-color/20 rounded overflow-hidden max-h-24 select-none relative mt-0.5 bg-surface-3 flex items-center justify-center">
                            <img src={a.url} alt={a.name} className="max-h-24 w-auto object-contain" />
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[9px] text-text-subtle border-t border-border-color/20 pt-1.5">
                          <span>{formatDate(a.uploaded_at)} • {a.size} • {a.uploaded_by}</span>
                          <div className="flex items-center gap-2 select-none">
                            <a
                              href={a.url}
                              download={a.name}
                              className="p-1 rounded hover:bg-surface-3 text-text-subtle hover:text-accent flex items-center justify-center"
                              title="Download Asset"
                            >
                              <Download size={10} />
                            </a>
                            <a
                              href={a.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded hover:bg-surface-3 text-text-subtle hover:text-accent flex items-center justify-center"
                              title="Preview Asset"
                            >
                              <Eye size={10} />
                            </a>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-1 text-text-subtle hover:text-error h-auto min-w-0"
                              onClick={() => setAttachmentDeleteId(a.id)}
                              title="Delete File"
                            >
                              <Trash2 size={10} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CollapsibleSection>

            {/* COLLAPSIBLE 11: Audit Information */}
            <CollapsibleSection id="audit" title="Audit Specifications" icon={<Activity size={14} className="text-accent" />}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-text-subtle block uppercase font-bold">Created By</span>
                  <span className="font-semibold text-text block mt-0.5">{lead.created_by || 'system-entry'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-subtle block uppercase font-bold">Registered At</span>
                  <span className="font-semibold text-text block mt-0.5">{formatDateTime(lead.created_at)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-subtle block uppercase font-bold">Last Updated By</span>
                  <span className="font-semibold text-text block mt-0.5">{lead.updated_by || 'system-entry'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-subtle block uppercase font-bold">Last Sync Timestamp</span>
                  <span className="font-semibold text-text block mt-0.5">{formatDateTime(lead.updated_at)}</span>
                </div>
              </div>
            </CollapsibleSection>

          </div>
        )}
      </Drawer>

      {/* 1. Lead Deletion Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteLead}
        title="Confirm Lead Deletion"
        description="Are you absolutely sure you want to delete this lead? This action is permanent and cannot be undone."
        variant="danger"
        isLoading={isDeleting}
      />

      {/* 2. Note Deletion Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!noteDeleteId}
        onClose={() => setNoteDeleteId(null)}
        onConfirm={handleDeleteNote}
        title="Confirm Note Deletion"
        description="Are you sure you want to permanently remove this note summary? This action cannot be reverted."
        variant="danger"
      />

      {/* 3. Attachment Deletion Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!attachmentDeleteId}
        onClose={() => setAttachmentDeleteId(null)}
        onConfirm={handleDeleteAttachment}
        title="Confirm File Removal"
        description="Are you sure you want to delete this file attachment from this opportunity profile?"
        variant="danger"
      />
    </>
  )
}

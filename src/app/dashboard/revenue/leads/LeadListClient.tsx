'use client'

import * as React from 'react'
import { Plus, Trash2, Edit, CheckSquare, X } from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Alert } from '@/components/ui/Alert'
import { LeadDetailsDrawer } from './LeadDetailsDrawer'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Lead } from '@/repositories/LeadRepository'
import { getLeadStatusVariant, getLeadPriorityVariant } from '@/lib/leadUtils'
import { createLeadAction, updateLeadAction, bulkUpdateLeadStatusAction, bulkDeleteLeadsAction } from './actions'
import { leadValidationSchema } from '@/lib/validation/lead.schema'
import { LeadStatus } from '@/lib/constants/leadStatus'

export interface LeadListClientProps {
  leads: Lead[]
  isReadOnly?: boolean
}

export function LeadListClient({ leads, isReadOnly = false }: LeadListClientProps) {
  const toast = useToast()
  
  // React 19 Optimistic State Updates
  const [optimisticLeads, setOptimisticLeads] = (React as any).useOptimistic(
    leads,
    (state: Lead[], action: { type: 'update_status'; ids: string[]; status: string } | { type: 'delete'; ids: string[] }) => {
      if (action.type === 'update_status') {
        return state.map(lead =>
          action.ids.includes(lead.lead_id)
            ? { ...lead, lead_status: action.status }
            : lead
        )
      }
      if (action.type === 'delete') {
        return state.filter(lead => !action.ids.includes(lead.lead_id))
      }
      return state
    }
  )

  // Navigation & Drawer overlays
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null)
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = React.useState(false)

  // Keep selectedLead in sync with updated leads prop from Server Components
  React.useEffect(() => {
    if (selectedLead) {
      const updated = leads.find(l => l.lead_id === selectedLead.lead_id)
      if (updated) {
        setSelectedLead(updated)
      }
    }
  }, [leads])
  
  // Create / Edit modal state
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false)
  const [editingLead, setEditingLead] = React.useState<Lead | null>(null)

  // Selection state for bulk actions
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string>>(new Set())

  // Mutation and request status states
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  // Form State Values
  const [parentName, setParentName] = React.useState('')
  const [phoneNumber, setPhoneNumber] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [preferredContactMethod, setPreferredContactMethod] = React.useState('Phone Call')
  const [leadSource, setLeadSource] = React.useState('Facebook')
  const [marketingCampaign, setMarketingCampaign] = React.useState('')
  const [priority, setPriority] = React.useState('medium')
  const [remarks, setRemarks] = React.useState('')
  const [leadStatus, setLeadStatus] = React.useState<string>(LeadStatus.NEW)

  // Clear Form State
  const resetForm = () => {
    setParentName('')
    setPhoneNumber('')
    setEmail('')
    setPreferredContactMethod('Phone Call')
    setLeadSource('Facebook')
    setMarketingCampaign('')
    setPriority('medium')
    setRemarks('')
    setLeadStatus(LeadStatus.NEW)
    setSaveError(null)
  }

  // Open Create Lead Modal
  const handleOpenCreate = () => {
    setEditingLead(null)
    resetForm()
    setIsFormModalOpen(true)
  }

  // Open Edit Lead Modal (called from table row click options or detail drawer!)
  const handleOpenEdit = (lead: Lead) => {
    setEditingLead(lead)
    setParentName((lead as any).parent?.parent_name || '')
    setPhoneNumber((lead as any).parent?.phone_number || '')
    setEmail((lead as any).parent?.email || '')
    setPreferredContactMethod((lead as any).parent?.preferred_contact_method || 'Phone Call')
    setLeadSource(lead.lead_source)
    setMarketingCampaign(lead.marketing_campaign || '')
    setPriority(lead.priority || 'medium')
    setRemarks(lead.remarks || '')
    setLeadStatus(lead.lead_status)
    setSaveError(null)
    setIsFormModalOpen(true)
  }

  // Form Submit Action (Create / Update)
  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault()

    const validation = leadValidationSchema.safeParse({
      parent_name: parentName,
      phone_number: phoneNumber,
      email: email || undefined,
      preferred_contact_method: preferredContactMethod,
      lead_source: leadSource,
      marketing_campaign: marketingCampaign || undefined,
      priority: priority || undefined,
      remarks: remarks || undefined,
      lead_status: leadStatus
    })

    if (!validation.success) {
      const errMsg = validation.error.issues[0]?.message || 'Input validation failed.'
      setSaveError(errMsg)
      return
    }

    setIsSaving(true)
    setSaveError(null)

    try {
      if (editingLead) {
        // Update Action
        const res = await updateLeadAction(editingLead.lead_id, editingLead.parent_id, {
          parent_name: parentName,
          phone_number: phoneNumber,
          email: email || undefined,
          preferred_contact_method: preferredContactMethod,
          lead_source: leadSource,
          marketing_campaign: marketingCampaign || undefined,
          priority: priority || undefined,
          remarks: remarks || undefined,
          lead_status: leadStatus
        })

        if (res.success) {
          toast.success('Lead Updated', `Lead profile for ${parentName || 'contact'} successfully updated.`)
          setIsFormModalOpen(false)
          setSelectedLead(null) // close drawer to refresh details if open
        } else {
          setSaveError(res.error || 'Failed to update lead')
        }
      } else {
        // Create Action
        const res = await createLeadAction({
          parent_name: parentName,
          phone_number: phoneNumber,
          email: email || undefined,
          preferred_contact_method: preferredContactMethod,
          lead_source: leadSource,
          marketing_campaign: marketingCampaign || undefined,
          priority: priority || undefined,
          remarks: remarks || undefined,
          lead_status: LeadStatus.NEW  // New leads always start as 'New'
        })

        if (res.success) {
          toast.success('Lead Registered', `Lead profile for ${parentName || 'new contact'} successfully registered.`)
          setIsFormModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to register lead')
        }
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Saving action failed'
      setSaveError(errMsg)
    } finally {
      setIsSaving(false)
    }
  }

  // Bulk Actions Handlers
  const [isBulkProcessing, setIsBulkProcessing] = React.useState(false)

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedKeys.size === 0) return
    const ids = Array.from(selectedKeys)
    setSelectedKeys(new Set())

    React.startTransition(async () => {
      setOptimisticLeads({ type: 'update_status', ids, status })
      try {
        const res = await bulkUpdateLeadStatusAction(ids, status)
        if (res.success) {
          toast.success('Bulk Update Complete', `Successfully updated status for ${ids.length} selected lead${ids.length === 1 ? '' : 's'}.`)
        } else {
          toast.error('Bulk Status Update Failed', res.error || 'An unexpected error occurred.')
        }
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Bulk status change error'
        toast.error('Bulk Status Update Error', errMsg)
      }
    })
  }

  const handleBulkDelete = async () => {
    if (selectedKeys.size === 0) return
    const ids = Array.from(selectedKeys)
    setIsBulkDeleteConfirmOpen(false)
    setSelectedKeys(new Set())

    React.startTransition(async () => {
      setOptimisticLeads({ type: 'delete', ids })
      try {
        const res = await bulkDeleteLeadsAction(ids)
        if (res.success) {
          toast.success('Bulk Delete Complete', `Successfully deleted ${ids.length} lead profile${ids.length === 1 ? '' : 's'}.`)
        } else {
          toast.error('Bulk Delete Failed', res.error || 'An unexpected error occurred.')
        }
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Bulk deletion error'
        toast.error('Bulk Delete Error', errMsg)
      }
    })
  }



  // Columns definition
  const columns: Column<Lead>[] = [
    {
      key: 'lead_no',
      label: 'Lead No',
      sortable: true,
      render: (val: string) => <span className="font-mono font-bold text-text">{val}</span>
    },
    {
      key: 'parent_name',
      label: 'Parent Name',
      sortable: true,
      render: (_, item) => (
        <div className="flex flex-col">
          <span className="font-semibold text-text">{(item as any).parent?.parent_name || '—'}</span>
          <span className="text-[10px] text-text-muted">{(item as any).parent?.email || 'No email registered'}</span>
        </div>
      )
    },
    {
      key: 'phone_number',
      label: 'Contact No',
      render: (_, item) => <span className="font-medium text-text-muted text-xs">{(item as any).parent?.phone_number || '—'}</span>
    },
    {
      key: 'lead_source',
      label: 'Source',
      sortable: true,
      render: (val: string) => <span className="text-text-muted text-[10px] font-bold uppercase tracking-wider">{val}</span>
    },
    {
      key: 'lead_status',
      label: 'Status',
      sortable: true,
      render: (val: string) => {
        return <Badge variant={getLeadStatusVariant(val)}>{val.toLowerCase()}</Badge>
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (val: string | null) => {
        if (!val) return <span className="text-text-subtle text-xs">—</span>
        return <Badge variant={getLeadPriorityVariant(val)} outline>{val.toLowerCase()}</Badge>
      }
    },
    {
      key: 'created_at',
      label: 'Created Date',
      sortable: true,
      render: (val: string) => (
        <span className="text-xs text-text-subtle">
          {new Date(val).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, item) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleOpenEdit(item)
          }}
          className={`p-1.5 rounded-lg border border-border-color bg-surface hover:bg-surface-2 text-text-muted hover:text-text transition-all scale-90 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          title="Edit lead profiles"
          disabled={isReadOnly}
        >
          <Edit size={12} />
        </button>
      )
    }
  ]

  const filterOptions = [
    {
      key: 'lead_status',
      label: 'Status',
      options: [
        { value: LeadStatus.QUALIFIED, label: 'Qualified' },
        { value: LeadStatus.NON_QUALIFIED, label: 'Non-Qualified' },
        { value: LeadStatus.DEMO_BOOKED, label: 'Demo Booked' },
        { value: LeadStatus.DEMO_RESCHEDULED, label: 'Demo Rescheduled' },
        { value: LeadStatus.DEMO_ATTENDED, label: 'Demo Attended' },
        { value: LeadStatus.INTERESTED, label: 'Interested' },
        { value: LeadStatus.NOT_INTERESTED, label: 'Not Interested' },
        { value: LeadStatus.NURTURE, label: 'Nurture' },
        { value: LeadStatus.ENROLLED, label: 'Enrolled' },
        { value: LeadStatus.LOST, label: 'Lost' },
        { value: LeadStatus.JUNK, label: 'Junk' }
      ]
    },
    {
      key: 'lead_source',
      label: 'Source',
      options: [
        { value: 'Facebook', label: 'Facebook' },
        { value: 'Google', label: 'Google' },
        { value: 'Referral', label: 'Referral' },
        { value: 'Instagram', label: 'Instagram' },
        { value: 'Direct', label: 'Direct' }
      ]
    }
  ]

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">
      

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            Lead Management Registry
          </h1>
          <p className="text-sm text-text-muted select-text">
            Log raw inbound customer inquiries, structure qualification status queues, and track timeline milestones.
          </p>
        </div>
        
        {/* Create Lead Trigger */}
        <Button variant="primary" className="gap-2 shrink-0 h-10 min-h-10 cursor-pointer" onClick={handleOpenCreate} disabled={isReadOnly}>
          <Plus size={18} />
          <span>Register Lead</span>
        </Button>
      </div>

      {/* Floating Bulk Action Bar (Visible when rows are checked) */}
      {selectedKeys.size > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-accent/8 border border-accent/20 p-4 rounded-xl shadow-sm animate-scale-up select-none">
          <div className="flex items-center gap-2 text-xs font-bold text-accent">
            <CheckSquare size={16} />
            <span>{selectedKeys.size} leads selected for batch processing</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">Change Status:</span>
            <Button
              variant="outline"
              size="sm"
              disabled={isBulkProcessing || isReadOnly}
              onClick={() => handleBulkStatusUpdate(LeadStatus.QUALIFIED)}
              className="py-1 px-2.5 h-7 min-h-7 text-[10px]"
            >
              Qualified
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={isBulkProcessing || isReadOnly}
              onClick={() => handleBulkStatusUpdate(LeadStatus.NON_QUALIFIED)}
              className="py-1 px-2.5 h-7 min-h-7 text-[10px]"
            >
              Non-Qualified
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={isBulkProcessing || isReadOnly}
              onClick={() => handleBulkStatusUpdate(LeadStatus.NURTURE)}
              className="py-1 px-2.5 h-7 min-h-7 text-[10px]"
            >
              Nurture
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={isBulkProcessing || isReadOnly}
              onClick={() => handleBulkStatusUpdate(LeadStatus.LOST)}
              className="py-1 px-2.5 h-7 min-h-7 text-[10px]"
            >
              Lost
            </Button>

            <div className="h-4 w-[1px] bg-border-color mx-1" />

            <Button
              variant="danger"
              size="sm"
              disabled={isBulkProcessing || isReadOnly}
              onClick={() => setIsBulkDeleteConfirmOpen(true)}
              className="py-1 px-2.5 h-7 min-h-7 text-[10px] gap-1"
            >
              <Trash2 size={12} />
              Batch Delete
            </Button>

            <button
              onClick={() => setSelectedKeys(new Set())}
              className="p-1 rounded-md text-accent hover:bg-accent/10 cursor-pointer ml-1"
              title="Clear selection"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Main Table Grid */}
      <DataTable
        columns={columns}
        data={optimisticLeads}
        uniqueKey="lead_id"
        emptyTitle="No lead entries matched"
        emptyDescription="Sync options or input criteria filters, or trigger a new lead creation profile details."
        filterOptions={filterOptions}
        onRowClick={lead => setSelectedLead(lead)}
        onSelectionChange={keys => setSelectedKeys(keys as Set<string>)}
      />

      {/* 1. Lead Details Drawer */}
      <LeadDetailsDrawer
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        lead={selectedLead}
        onLeadDeleted={() => {
          setSelectedLead(null)
          toast.success('Lead Deleted', 'Lead profile successfully removed from the database.')
        }}
        onOpenEditLead={(lead: Lead) => {
          handleOpenEdit(lead)
        }}
      />

      {/* Bulk Deletion Confirmation Overlay */}
      <ConfirmDialog
        isOpen={isBulkDeleteConfirmOpen}
        onClose={() => setIsBulkDeleteConfirmOpen(false)}
        onConfirm={handleBulkDelete}
        title="Confirm Bulk Deletion"
        description={`Are you sure you want to permanently delete all ${selectedKeys.size} selected leads? This action is irreversible.`}
        variant="danger"
        isLoading={isBulkProcessing}
      />

      {/* 2. Unified Create / Edit Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingLead ? 'Update Lead Profile' : 'Register New Lead'}
        description={editingLead ? 'Modify inquiry context, comments or source parameters.' : 'Insert raw inquiry details to database leads tables.'}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsFormModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveLead} isLoading={isSaving} disabled={isReadOnly || isSaving}>
              {editingLead ? 'Update Profile' : 'Register Profile'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveLead} className="flex flex-col gap-4 text-xs select-text">
          <fieldset disabled={isReadOnly} className="flex flex-col gap-4 border-none p-0 m-0 min-w-0">
            {saveError && (
            <Alert variant="danger" title="Save Operation Error">
              {saveError}
            </Alert>
          )}

          {/* Section: Parent (Required details) */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold text-accent uppercase tracking-wider block border-b border-border-color pb-1 select-none">
              Guardian Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Parent / Guardian Name (Optional)"
                value={parentName}
                onChange={e => setParentName(e.target.value)}
                placeholder="Esha Varma"
              />
              <Input
                label="Contact Phone Number"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address (Optional)"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="esha@yahoo.com"
              />
              <Select
                label="Preferred Contact Method"
                value={preferredContactMethod}
                onChange={e => setPreferredContactMethod(e.target.value)}
              >
                <option value="Phone Call">Phone Call</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
              </Select>
            </div>
          </div>

          {/* Section: Lead metadata */}
          <div className="flex flex-col gap-3 pt-2">
            <span className="text-[10px] font-bold text-accent uppercase tracking-wider block border-b border-border-color pb-1 select-none">
              Acquisition & Pipeline Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Acquisition Source"
                value={leadSource}
                onChange={e => setLeadSource(e.target.value)}
                required
              >
                <option value="Facebook">Facebook</option>
                <option value="Google">Google Ads</option>
                <option value="Referral">Referral</option>
                <option value="Instagram">Instagram</option>
                <option value="Direct">Direct</option>
              </Select>
              <Input
                label="Marketing Campaign"
                value={marketingCampaign}
                onChange={e => setMarketingCampaign(e.target.value)}
                placeholder="Summer Batch Promo"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Lead Status Queue — only shown when editing an existing lead */}
              {editingLead && (
                <Select
                  label="Lead Status Queue"
                  value={leadStatus}
                  onChange={e => setLeadStatus(e.target.value)}
                >
                  <option value={LeadStatus.NEW}>New</option>
                  <option value={LeadStatus.FIRST_CONTACT}>First Contact</option>
                  <option value={LeadStatus.CONNECTED}>Connected</option>
                  <option value={LeadStatus.QUALIFIED}>Qualified</option>
                  <option value={LeadStatus.DEMO_SCHEDULED}>Demo Scheduled</option>
                  <option value={LeadStatus.DEMO_COMPLETED}>Demo Completed</option>
                  <option value={LeadStatus.INTERESTED}>Interested</option>
                  <option value={LeadStatus.NEGOTIATION}>Negotiation</option>
                  <option value={LeadStatus.NON_QUALIFIED}>Non-Qualified</option>
                  <option value={LeadStatus.NOT_INTERESTED}>Not Interested</option>
                  <option value={LeadStatus.NURTURE}>Nurture</option>
                  <option value={LeadStatus.LOST}>Lost</option>
                  <option value={LeadStatus.JUNK}>Junk</option>
                </Select>
              )}
              <Select
                label="Priority Alert level"
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </Select>
            </div>
            <Textarea
              label="Staff Inquiry Comments / Remarks"
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              placeholder="Provide context regarding class level, preferred topics, or calendar schedule notes..."
              rows={2}
            />
          </div>
          </fieldset>
        </form>
      </Modal>

    </div>
  )
}

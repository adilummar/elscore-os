'use client'

import * as React from 'react'
import { Plus, Trash2, CheckSquare, X, Briefcase } from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { DesignationWithCount } from './page'
import { DesignationDetailsDrawer } from './DesignationDetailsDrawer'
import { createDesignationAction, updateDesignationAction, archiveDesignationAction } from '../actions'

interface DesignationListClientProps {
  designations: DesignationWithCount[]
  permissionsMap?: Record<string, boolean>
}

type DesignationStatus = 'Active' | 'Inactive' | 'Archived'

export function DesignationListClient({ designations, permissionsMap }: DesignationListClientProps) {
  const toast = useToast()

  // Selected item state
  const [selectedDesg, setSelectedDesg] = React.useState<DesignationWithCount | null>(null)
  
  // Create / Edit modal state
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false)
  const [editingDesg, setEditingDesg] = React.useState<DesignationWithCount | null>(null)

  // Selection keys
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string>>(new Set())

  // Mutator variables
  const [name, setName] = React.useState('')
  const [status, setStatus] = React.useState<DesignationStatus>('Active')
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  // Sync selected item state
  React.useEffect(() => {
    if (selectedDesg) {
      const updated = designations.find(d => d.designation_id === selectedDesg.designation_id)
      if (updated) {
        setSelectedDesg(updated)
      }
    }
  }, [designations])

  const handleOpenCreate = () => {
    setEditingDesg(null)
    setName('')
    setStatus('Active')
    setSaveError(null)
    setIsFormModalOpen(true)
  }

  const handleOpenEdit = (desg: DesignationWithCount) => {
    setEditingDesg(desg)
    setName(desg.name)
    setStatus(desg.status as DesignationStatus)
    setSaveError(null)
    setIsFormModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveError(null)

    try {
      if (editingDesg) {
        const res = await updateDesignationAction(editingDesg.designation_id, { name, status })
        if (res.success) {
          toast.success('Designation Updated', `Designation title "${name}" successfully updated.`)
          setIsFormModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to update designation.')
        }
      } else {
        const res = await createDesignationAction({ name, status })
        if (res.success) {
          toast.success('Designation Created', `Designation title "${name}" successfully created.`)
          setIsFormModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to create designation.')
        }
      }
    } catch (err: any) {
      setSaveError(err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  // Column definitions
  const columns: Column<DesignationWithCount>[] = [
    {
      key: 'name',
      label: 'Designation Title',
      sortable: true
    },
    {
      key: 'employeeCount',
      label: 'Active EmployeesCount',
      sortable: true,
      render: (item) => `${item.employeeCount} active`
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (item) => {
        let variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' = 'info'
        if (item.status === 'Active') variant = 'success'
        else if (item.status === 'Inactive') variant = 'warning'
        else if (item.status === 'Archived') variant = 'danger'
        return <Badge variant={variant}>{item.status}</Badge>
      }
    },
    {
      key: 'created_at',
      label: 'Created Date',
      sortable: true,
      render: (item) => new Date(item.created_at).toLocaleDateString()
    }
  ]

  const filters = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'Active', label: 'Active' },
        { value: 'Inactive', label: 'Inactive' },
        { value: 'Archived', label: 'Archived' }
      ]
    }
  ]

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            Designation Directory Registry
          </h1>
          <p className="text-sm text-text-subtle select-text">
            Manage company roles, designation scales, and operational titles.
          </p>
        </div>

        {permissionsMap?.['designation.create'] && (
          <Button variant="primary" className="gap-2 shrink-0 h-10 min-h-10 cursor-pointer" onClick={handleOpenCreate}>
            <Plus size={18} />
            <span>Add Designation</span>
          </Button>
        )}
      </div>

      {/* Table grid wrapper */}
      <div className="bg-surface border border-border-color rounded-xl overflow-hidden shadow-sm">
        <DataTable
          uniqueKey="designation_id"
          data={designations as any}
          columns={columns as any}
          filterOptions={filters}
          onRowClick={(desg) => setSelectedDesg(desg as DesignationWithCount)}
          emptyTitle="No Designations Registered"
          emptyDescription="Insert your first corporate designation to begin structuring roles."
        />
      </div>

      {/* Details Drawer */}
      <DesignationDetailsDrawer
        isOpen={!!selectedDesg}
        onClose={() => setSelectedDesg(null)}
        designation={selectedDesg}
        onUpdateSuccess={() => setSelectedDesg(null)}
      />

      {/* Save Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingDesg ? 'Update Designation' : 'Create Designation'}
        description={editingDesg ? 'Modify designation details or titles.' : 'Onboard a new administrative position designation.'}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsFormModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave} isLoading={isSaving}>
              {editingDesg ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4 text-xs select-text">
          {saveError && (
            <Alert variant="danger" title="Save Error">
              {saveError}
            </Alert>
          )}

          <Input
            label="Designation Title"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Sales Manager, HR Manager, Tutor"
            required
          />

          <Select
            label="Status"
            value={status}
            onChange={e => setStatus(e.target.value as DesignationStatus)}
            required
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Archived">Archived</option>
          </Select>
        </form>
      </Modal>

    </div>
  )
}

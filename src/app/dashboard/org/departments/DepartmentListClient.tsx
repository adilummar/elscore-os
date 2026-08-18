'use client'

import * as React from 'react'
import { Plus, Trash2, CheckSquare, X, Building } from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { DepartmentWithCount } from './page'
import { DepartmentDetailsDrawer } from './DepartmentDetailsDrawer'
import { createDepartmentAction, updateDepartmentAction, archiveDepartmentAction } from '../actions'

interface DepartmentListClientProps {
  departments: DepartmentWithCount[]
  permissionsMap?: Record<string, boolean>
}

type DepartmentStatus = 'Active' | 'Inactive' | 'Archived'

export function DepartmentListClient({ departments, permissionsMap }: DepartmentListClientProps) {
  const toast = useToast()

  // Selected item state
  const [selectedDept, setSelectedDept] = React.useState<DepartmentWithCount | null>(null)
  
  // Create / Edit modal state
  const [isFormModalOpen, setIsFormModalOpen] = React.useState(false)
  const [editingDept, setEditingDept] = React.useState<DepartmentWithCount | null>(null)

  // Selection keys
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string>>(new Set())

  // Mutator indicators
  const [name, setName] = React.useState('')
  const [status, setStatus] = React.useState<DepartmentStatus>('Active')
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  // Sync selected item state
  React.useEffect(() => {
    if (selectedDept) {
      const updated = departments.find(d => d.department_id === selectedDept.department_id)
      if (updated) {
        setSelectedDept(updated)
      }
    }
  }, [departments])

  const handleOpenCreate = () => {
    setEditingDept(null)
    setName('')
    setStatus('Active')
    setSaveError(null)
    setIsFormModalOpen(true)
  }

  const handleOpenEdit = (dept: DepartmentWithCount) => {
    setEditingDept(dept)
    setName(dept.name)
    setStatus(dept.status as DepartmentStatus)
    setSaveError(null)
    setIsFormModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveError(null)

    try {
      if (editingDept) {
        const res = await updateDepartmentAction(editingDept.department_id, { name, status })
        if (res.success) {
          toast.success('Department Updated', `Department "${name}" successfully updated.`)
          setIsFormModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to update department.')
        }
      } else {
        const res = await createDepartmentAction({ name, status })
        if (res.success) {
          toast.success('Department Created', `Department "${name}" successfully created.`)
          setIsFormModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to create department.')
        }
      }
    } catch (err: any) {
      setSaveError(err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  // Column definitions
  const columns: Column<DepartmentWithCount>[] = [
    {
      key: 'name',
      label: 'Department Name',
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
            Department Directory Registry
          </h1>
          <p className="text-sm text-text-subtle select-text">
            Manage administrative departments, check active staff assignments, and update statuses.
          </p>
        </div>

        {permissionsMap?.['department.create'] && (
          <Button variant="primary" className="gap-2 shrink-0 h-10 min-h-10 cursor-pointer" onClick={handleOpenCreate}>
            <Plus size={18} />
            <span>Add Department</span>
          </Button>
        )}
      </div>

      {/* Main data table grid */}
      <div className="bg-surface border border-border-color rounded-xl overflow-hidden shadow-sm">
        <DataTable
          uniqueKey="department_id"
          data={departments as any}
          columns={columns as any}
          filterOptions={filters}
          onRowClick={(dept) => setSelectedDept(dept as DepartmentWithCount)}
          emptyTitle="No Departments Registered"
          emptyDescription="Insert your first corporate department to begin structuring assignments."
        />
      </div>

      {/* Info Drawer */}
      <DepartmentDetailsDrawer
        isOpen={!!selectedDept}
        onClose={() => setSelectedDept(null)}
        department={selectedDept}
        onUpdateSuccess={() => setSelectedDept(null)}
      />

      {/* Save Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingDept ? 'Update Department' : 'Create Department'}
        description={editingDept ? 'Modify department settings or names.' : 'Define a new administrative department.'}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsFormModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave} isLoading={isSaving}>
              {editingDept ? 'Update' : 'Create'}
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
            label="Department Name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Sales, HR, Academic"
            required
          />

          <Select
            label="Status"
            value={status}
            onChange={e => setStatus(e.target.value as DepartmentStatus)}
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

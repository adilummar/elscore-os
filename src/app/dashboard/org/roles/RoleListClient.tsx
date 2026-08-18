'use client'

import * as React from 'react'
import { Plus, CheckSquare, X, Shield, Lock, Users, Briefcase, Award } from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { RawRole } from '@/repositories/RoleRepository'
import type { RawPermission } from '@/repositories/PermissionRepository'
import type { RawRolePermission } from '@/repositories/RolePermissionRepository'
import type { RawEmployee } from '@/repositories/EmployeeRepository'
import type { RawEmployeeRole } from '@/repositories/EmployeeRoleRepository'
import { RoleWithDetails } from './page'
import { RoleDetailsDrawer } from './RoleDetailsDrawer'
import { PermissionDetailsDrawer } from './PermissionDetailsDrawer'
import {
  createRoleAction,
  updateRoleAction,
  createPermissionAction,
  assignRoleAction,
  removeRoleAction
} from './actions'

interface RoleListClientProps {
  roles: RoleWithDetails[]
  permissions: RawPermission[]
  rolePermissions: RawRolePermission[]
  employees: RawEmployee[]
  employeeRoles: RawEmployeeRole[]
  permissionsMap?: Record<string, boolean>
  bootstrapCeoId?: string | null
}

type TabType = 'roles' | 'permissions' | 'assignments'

export function RoleListClient({
  roles,
  permissions,
  rolePermissions,
  employees,
  employeeRoles,
  permissionsMap,
  bootstrapCeoId
}: RoleListClientProps) {
  const toast = useToast()

  // Selected item states
  const [activeTab, setActiveTab] = React.useState<TabType>('roles')
  const [selectedRole, setSelectedRole] = React.useState<RoleWithDetails | null>(null)
  const [selectedPermission, setSelectedPermission] = React.useState<RawPermission | null>(null)
  const [selectedEmployee, setSelectedEmployee] = React.useState<RawEmployee | null>(null)

  // Modals state
  const [isRoleModalOpen, setIsRoleModalOpen] = React.useState(false)
  const [editingRole, setEditingRole] = React.useState<RawRole | null>(null)

  const [isPermissionModalOpen, setIsPermissionModalOpen] = React.useState(false)
  const [editingPermission, setEditingPermission] = React.useState<RawPermission | null>(null)

  const [isAssignModalOpen, setIsAssignModalOpen] = React.useState(false)

  // Mutation variables
  const [name, setName] = React.useState('')
  const [status, setStatus] = React.useState<'Active' | 'Inactive' | 'Archived'>('Active')
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  // Permission mutation state
  const [permName, setPermName] = React.useState('')
  const [permCode, setPermCode] = React.useState('')
  const [permCategory, setPermCategory] = React.useState('')
  const [permStatus, setPermStatus] = React.useState<'Active' | 'Inactive' | 'Archived'>('Active')

  // Role Assignment Form state
  const [assignRoleId, setAssignRoleId] = React.useState('')
  const [assignIsPrimary, setAssignIsPrimary] = React.useState(false)
  const [isAssigning, setIsAssigning] = React.useState(false)
  const [assignError, setAssignError] = React.useState<string | null>(null)

  // Sync details drawers
  React.useEffect(() => {
    if (selectedRole) {
      const updated = roles.find(r => r.role_id === selectedRole.role_id)
      if (updated) setSelectedRole(updated)
    }
  }, [roles])

  React.useEffect(() => {
    if (selectedPermission) {
      const updated = permissions.find(p => p.permission_id === selectedPermission.permission_id)
      if (updated) setSelectedPermission(updated)
    }
  }, [permissions])

  // Modals controllers
  const handleOpenCreateRole = () => {
    setEditingRole(null)
    setName('')
    setStatus('Active')
    setSaveError(null)
    setIsRoleModalOpen(true)
  }

  const handleOpenEditRole = (roleItem: RawRole) => {
    setEditingRole(roleItem)
    setName(roleItem.name)
    setStatus(roleItem.status as any)
    setSaveError(null)
    setIsRoleModalOpen(true)
  }

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveError(null)

    try {
      if (editingRole) {
        const res = await updateRoleAction(editingRole.role_id, { name, status })
        if (res.success) {
          toast.success('Role Updated', `Role details for "${name}" successfully updated.`)
          setIsRoleModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to update role.')
        }
      } else {
        const res = await createRoleAction({ name, status })
        if (res.success) {
          toast.success('Role Created', `Role "${name}" successfully created.`)
          setIsRoleModalOpen(false)
        } else {
          setSaveError(res.error || 'Failed to create role.')
        }
      }
    } catch (err: any) {
      setSaveError(err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  // Permission Modals
  const handleOpenCreatePermission = () => {
    setEditingPermission(null)
    setPermName('')
    setPermCode('')
    setPermCategory('')
    setPermStatus('Active')
    setSaveError(null)
    setIsPermissionModalOpen(true)
  }

  const handleSavePermission = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveError(null)

    try {
      const res = await createPermissionAction({
        name: permName,
        code: permCode,
        category: permCategory,
        status: permStatus
      })
      if (res.success) {
        toast.success('Permission Created', `Permission "${permName}" successfully created.`)
        setIsPermissionModalOpen(false)
      } else {
        setSaveError(res.error || 'Failed to create permission.')
      }
    } catch (err: any) {
      setSaveError(err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  // Role Assignment Actions
  const handleOpenAssign = (employee: RawEmployee) => {
    setSelectedEmployee(employee)
    setAssignRoleId('')
    setAssignIsPrimary(false)
    setAssignError(null)
    setIsAssignModalOpen(true)
  }

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEmployee) return
    setIsAssigning(true)
    setAssignError(null)

    try {
      const res = await assignRoleAction(selectedEmployee.employee_id, assignRoleId, assignIsPrimary)
      if (res.success) {
        toast.success('Role Assigned', `Role successfully assigned to employee.`)
        setIsAssignModalOpen(false)
      } else {
        setAssignError(res.error || 'Assignment configuration failed.')
      }
    } catch (err: any) {
      setAssignError(err.message || 'An error occurred.')
    } finally {
      setIsAssigning(false)
    }
  }

  const handleRemoveEmployeeRole = async (employeeId: string, roleId: string) => {
    try {
      const res = await removeRoleAction(employeeId, roleId)
      if (res.success) {
        toast.success('Role Revoked', 'Role association removed successfully.')
      } else {
        toast.error('Failed to Revoke', res.error || 'Revoke operation failed.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An unexpected error occurred.')
    }
  }

  // Column definitions
  const roleColumns: Column<RoleWithDetails>[] = [
    {
      key: 'name',
      label: 'Role Name',
      sortable: true
    },
    {
      key: 'permissionsCount',
      label: 'Mapped Capabilities',
      sortable: true,
      render: (item) => `${item.permissionsCount} permissions`
    },
    {
      key: 'employeeCount',
      label: 'Assigned Staff',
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

  const permissionColumns: Column<RawPermission>[] = [
    {
      key: 'name',
      label: 'Permission Name',
      sortable: true
    },
    {
      key: 'code',
      label: 'Access Code',
      sortable: true,
      render: (item) => <span className="font-mono text-[10px] text-text-subtle">{item.code}</span>
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true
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
    }
  ]

  const activeEmployees = employees.filter(e => e.status !== 'Archived')

  const employeeColumns: Column<RawEmployee>[] = [
    {
      key: 'employee_no',
      label: 'Employee No',
      sortable: true
    },
    {
      key: 'full_name',
      label: 'Staff Name',
      sortable: true,
      render: (item) => `${item.first_name} ${item.last_name}`
    },
    {
      key: 'assigned_roles',
      label: 'Assigned Roles & Primary Config',
      render: (item) => {
        const empRoles = employeeRoles.filter(er => er.employee_id === item.employee_id)
        if (empRoles.length === 0) {
          return <span className="text-text-muted italic">No Roles Associated</span>
        }
        return (
          <div className="flex flex-wrap gap-1.5 max-w-sm">
            {empRoles.map(er => {
              const roleObj = roles.find(r => r.role_id === er.role_id)
              if (!roleObj) return null
              return (
                <div key={er.employee_role_id} className="flex items-center gap-1 bg-surface-2 border border-border-color rounded px-1.5 py-0.5 text-[10px]">
                  <span className="font-medium text-text">{roleObj.name}</span>
                  {er.is_primary || (item.employee_id === bootstrapCeoId && roleObj.name === 'CEO') ? (
                    <Badge variant="success">{er.is_primary ? 'Primary' : 'CEO'}</Badge>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveEmployeeRole(item.employee_id, er.role_id)
                      }}
                      className="text-text-muted hover:text-error pl-1 font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )
      }
    },
    {
      key: 'action',
      label: 'Assign Roles',
      render: (item) => (
        <Button
          variant="outline"
          size="sm"
          className="h-8 min-h-8 text-[10px]"
          onClick={(e) => {
            e.stopPropagation()
            handleOpenAssign(item)
          }}
        >
          Assign Role
        </Button>
      )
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

  const activeRolesToAssign = roles.filter(r => r.status === 'Active')

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            Roles & Permissions Registry
          </h1>
          <p className="text-sm text-text-subtle select-text">
            Configure system authorization profiles, assign scopes, and map corporate employee roles.
          </p>
        </div>

        {activeTab === 'roles' ? (
          <Button variant="primary" className="gap-2 shrink-0 h-10 min-h-10 cursor-pointer" onClick={handleOpenCreateRole}>
            <Plus size={18} />
            <span>Add Role</span>
          </Button>
        ) : activeTab === 'permissions' ? (
          <Button variant="primary" className="gap-2 shrink-0 h-10 min-h-10 cursor-pointer" onClick={handleOpenCreatePermission}>
            <Plus size={18} />
            <span>Add Permission</span>
          </Button>
        ) : null}
      </div>

      {/* Main workspace navigation tabs */}
      <div className="flex border-b border-border-color pb-1 select-none text-[12px] font-bold text-text-subtle gap-2">
        <button
          onClick={() => setActiveTab('roles')}
          className={`pb-2.5 px-4 relative cursor-pointer outline-none flex items-center gap-1.5 ${activeTab === 'roles' ? 'text-accent border-b-2 border-accent' : 'hover:text-text'}`}
        >
          <Shield size={15} />
          <span>Role Management</span>
        </button>
        <button
          onClick={() => setActiveTab('permissions')}
          className={`pb-2.5 px-4 relative cursor-pointer outline-none flex items-center gap-1.5 ${activeTab === 'permissions' ? 'text-accent border-b-2 border-accent' : 'hover:text-text'}`}
        >
          <Lock size={15} />
          <span>Permissions Catalog</span>
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={`pb-2.5 px-4 relative cursor-pointer outline-none flex items-center gap-1.5 ${activeTab === 'assignments' ? 'text-accent border-b-2 border-accent' : 'hover:text-text'}`}
        >
          <Users size={15} />
          <span>Staff Role Assignments</span>
        </button>
      </div>

      {/* Main Tab content */}
      <div className="bg-surface border border-border-color rounded-xl overflow-hidden shadow-sm">
        {activeTab === 'roles' && (
          <DataTable
            uniqueKey="role_id"
            data={roles as any}
            columns={roleColumns as any}
            filterOptions={filters}
            onRowClick={(roleItem) => setSelectedRole(roleItem as RoleWithDetails)}
            emptyTitle="No Roles Registered"
            emptyDescription="Create a corporate role to map permissions capabilities."
          />
        )}

        {activeTab === 'permissions' && (
          <DataTable
            uniqueKey="permission_id"
            data={permissions as any}
            columns={permissionColumns as any}
            filterOptions={filters}
            onRowClick={(perm) => setSelectedPermission(perm as RawPermission)}
            emptyTitle="No Permissions Seeded"
            emptyDescription="System capabilities catalogue is empty."
          />
        )}

        {activeTab === 'assignments' && (
          <DataTable
            uniqueKey="employee_id"
            data={activeEmployees as any}
            columns={employeeColumns as any}
            emptyTitle="No Employees Found"
            emptyDescription="No active staff profile registered to bind roles."
          />
        )}
      </div>

      {/* Details Drawers */}
      <RoleDetailsDrawer
        isOpen={!!selectedRole}
        onClose={() => setSelectedRole(null)}
        role={selectedRole}
        permissions={permissions}
        rolePermissions={rolePermissions}
        employees={employees}
        employeeRoles={employeeRoles}
        onUpdateSuccess={() => {
          setSelectedRole(null)
        }}
      />

      <PermissionDetailsDrawer
        isOpen={!!selectedPermission}
        onClose={() => setSelectedPermission(null)}
        permission={selectedPermission}
        onUpdateSuccess={() => {
          setSelectedPermission(null)
        }}
      />

      {/* Create / Edit Role Modal */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        title={editingRole ? 'Update Role' : 'Create Role'}
        description={editingRole ? 'Modify role configurations.' : 'Register a new administrative access role.'}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsRoleModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveRole} isLoading={isSaving}>
              {editingRole ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveRole} className="flex flex-col gap-4 text-xs select-text">
          {saveError && (
            <Alert variant="danger" title="Save Error">
              {saveError}
            </Alert>
          )}

          <Input
            label="Role Name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Sales counselor, HR Assistant"
            required
          />

          <Select
            label="Status"
            value={status}
            onChange={e => setStatus(e.target.value as any)}
            required
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Archived">Archived</option>
          </Select>
        </form>
      </Modal>

      {/* Create Permission Modal */}
      <Modal
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        title="Create Permission"
        description="Register a new granular capability rule definition."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsPermissionModalOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSavePermission} isLoading={isSaving}>
              Create
            </Button>
          </>
        }
      >
        <form onSubmit={handleSavePermission} className="flex flex-col gap-4 text-xs select-text">
          {saveError && (
            <Alert variant="danger" title="Save Error">
              {saveError}
            </Alert>
          )}

          <Input
            label="Permission Name"
            value={permName}
            onChange={e => setPermName(e.target.value)}
            placeholder="e.g. Create Lead, View Attendance"
            required
          />

          <Input
            label="Access Code"
            value={permCode}
            onChange={e => setPermCode(e.target.value)}
            placeholder="e.g. lead:create, hr:attendance"
            required
          />

          <Input
            label="Category Group"
            value={permCategory}
            onChange={e => setPermCategory(e.target.value)}
            placeholder="e.g. Lead, HR, Finance"
            required
          />

          <Select
            label="Status"
            value={permStatus}
            onChange={e => setPermStatus(e.target.value as any)}
            required
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Archived">Archived</option>
          </Select>
        </form>
      </Modal>

      {/* Role Assignment Modal */}
      {selectedEmployee && (
        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          title={`Assign Role to: ${selectedEmployee.first_name} ${selectedEmployee.last_name}`}
          description="Map an additional capability profile to this employee."
          footer={
            <>
              <Button variant="ghost" size="sm" onClick={() => setIsAssignModalOpen(false)} disabled={isAssigning}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveAssignment} isLoading={isAssigning}>
                Assign Role
              </Button>
            </>
          }
        >
          <form onSubmit={handleSaveAssignment} className="flex flex-col gap-4 text-xs select-text">
            {assignError && (
              <Alert variant="danger" title="Assignment Error">
                {assignError}
              </Alert>
            )}

            <Select
              label="Select Role Profile"
              value={assignRoleId}
              onChange={e => setAssignRoleId(e.target.value)}
              required
            >
              <option value="">— Select Active Role —</option>
              {activeRolesToAssign.map(r => (
                <option key={r.role_id} value={r.role_id}>{r.name}</option>
              ))}
            </Select>

            <div className="flex items-center gap-2 mt-1">
              <input
                type="checkbox"
                id="isPrimaryRoleCheckbox"
                checked={assignIsPrimary}
                onChange={e => setAssignIsPrimary(e.target.checked)}
                className="w-3.5 h-3.5 border-border-color rounded focus:ring-accent cursor-pointer"
              />
              <label htmlFor="isPrimaryRoleCheckbox" className="font-semibold text-text cursor-pointer select-none">
                Designate as Primary Role for this Employee
              </label>
            </div>
          </form>
        </Modal>
      )}

    </div>
  )
}

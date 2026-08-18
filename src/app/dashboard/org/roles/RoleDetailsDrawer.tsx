'use client'

import * as React from 'react'
import { Calendar, User, Info, Shield, Users, Save, ShieldAlert } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import type { RawRole } from '@/repositories/RoleRepository'
import type { RawPermission } from '@/repositories/PermissionRepository'
import type { RawRolePermission } from '@/repositories/RolePermissionRepository'
import type { RawEmployee } from '@/repositories/EmployeeRepository'
import type { RawEmployeeRole } from '@/repositories/EmployeeRoleRepository'
import { updateRoleAction, archiveRoleAction } from './actions'
import { updateRolePermissionsAction } from './actions'

interface RoleDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  role: RawRole | null
  permissions: RawPermission[]
  rolePermissions: RawRolePermission[]
  employees: RawEmployee[]
  employeeRoles: RawEmployeeRole[]
  onUpdateSuccess: () => void
}

type ScopeType = 'Own' | 'Team' | 'Department' | 'Organization'

export function RoleDetailsDrawer({
  isOpen,
  onClose,
  role,
  permissions,
  rolePermissions,
  employees,
  employeeRoles,
  onUpdateSuccess
}: RoleDetailsDrawerProps) {
  const toast = useToast()
  
  // Section toggle tabs inside drawer
  const [activeSubTab, setActiveSubTab] = React.useState<'properties' | 'permissions' | 'employees'>('properties')
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = React.useState(false)
  
  // State for permissions matrix
  const [matrixState, setMatrixState] = React.useState<Record<string, { enabled: boolean; scope: ScopeType }>>({})
  const [isSavingPermissions, setIsSavingPermissions] = React.useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false)

  // Load initial permission mappings for role
  React.useEffect(() => {
    if (role && isOpen) {
      const state: Record<string, { enabled: boolean; scope: ScopeType }> = {}
      
      // Initialize all permissions as disabled with 'Own' scope
      permissions.forEach(p => {
        state[p.permission_id] = { enabled: false, scope: 'Own' }
      })

      // Overwrite with active mappings from rolePermissions
      const roleMaps = rolePermissions.filter(m => m.role_id === role.role_id)
      roleMaps.forEach(m => {
        state[m.permission_id] = { enabled: true, scope: m.scope as ScopeType }
      })

      setMatrixState(state)
    }
  }, [role, permissions, rolePermissions, isOpen])

  if (!role) return null

  // List assigned employees to this role
  const assignedEmployeeIds = employeeRoles
    .filter(er => er.role_id === role.role_id)
    .map(er => er.employee_id)

  const assignedEmployeesList = employees.filter(emp => assignedEmployeeIds.includes(emp.employee_id))

  const handleToggleStatus = async () => {
    setIsUpdatingStatus(true)
    const newStatus = role.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await updateRoleAction(role.role_id, { status: newStatus })
      if (res.success) {
        toast.success('Role Status Updated', `Role status successfully set to ${newStatus}.`)
        onUpdateSuccess()
      } else {
        toast.error('Status Update Failed', res.error || 'Failed to update role status.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleArchive = async () => {
    setIsUpdatingStatus(true)
    try {
      const res = await archiveRoleAction(role.role_id)
      if (res.success) {
        toast.success('Role Archived', 'Role status successfully set to Archived.')
        onUpdateSuccess()
        onClose()
      } else {
        toast.error('Archiving Failed', res.error || 'Failed to archive role.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsUpdatingStatus(false)
      setIsArchiveConfirmOpen(false)
    }
  }

  const handleSavePermissions = async () => {
    setIsSavingPermissions(true)
    const payload = Object.entries(matrixState)
      .filter(([_, value]) => value.enabled)
      .map(([permission_id, value]) => ({
        permission_id,
        scope: value.scope
      }))

    try {
      const res = await updateRolePermissionsAction(role.role_id, payload)
      if (res.success) {
        toast.success('Permissions Matrix Saved', `Successfully mapped ${payload.length} permissions to role "${role.name}".`)
        onUpdateSuccess()
      } else {
        toast.error('Failed to Save Permissions', res.error || 'Check status constraints.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An unexpected error occurred.')
    } finally {
      setIsSavingPermissions(false)
    }
  }

  // Group permissions by category for visual matrix
  const permissionsByCategory: Record<string, RawPermission[]> = {}
  permissions.filter(p => p.status === 'Active').forEach(p => {
    if (!permissionsByCategory[p.category]) {
      permissionsByCategory[p.category] = []
    }
    permissionsByCategory[p.category].push(p)
  })

  // Drawer Footer layout
  const drawerFooter = (
    <div className="flex items-center justify-between w-full pt-1 select-none">
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 text-error hover:bg-error-subtle"
        onClick={() => setIsArchiveConfirmOpen(true)}
        disabled={role.status === 'Archived'}
      >
        <ShieldAlert size={14} />
        <span>Archive Role</span>
      </Button>

      {activeSubTab === 'permissions' ? (
        <Button
          variant="primary"
          size="sm"
          className="gap-1.5"
          onClick={handleSavePermissions}
          isLoading={isSavingPermissions}
          disabled={role.status !== 'Active'}
        >
          <Save size={14} />
          <span>Save Permissions</span>
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={handleToggleStatus}
          isLoading={isUpdatingStatus}
          disabled={role.status === 'Archived'}
        >
          <Shield size={14} />
          <span>{role.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
        </Button>
      )}
    </div>
  )

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title={role.name}
        description="Role definition, permission matrix, and active employee mappings."
        footer={drawerFooter}
      >
        <div className="flex flex-col gap-5">
          {/* Sub-tab selection row */}
          <div className="flex border-b border-border-color pb-1 select-none text-[11px] font-bold text-text-subtle">
            <button
              onClick={() => setActiveSubTab('properties')}
              className={`pb-2 px-3 relative cursor-pointer outline-none ${activeSubTab === 'properties' ? 'text-accent border-b-2 border-accent' : 'hover:text-text'}`}
            >
              Role Properties
            </button>
            <button
              onClick={() => setActiveSubTab('permissions')}
              className={`pb-2 px-3 relative cursor-pointer outline-none ${activeSubTab === 'permissions' ? 'text-accent border-b-2 border-accent' : 'hover:text-text'}`}
            >
              Permission Matrix
            </button>
            <button
              onClick={() => setActiveSubTab('employees')}
              className={`pb-2 px-3 relative cursor-pointer outline-none ${activeSubTab === 'employees' ? 'text-accent border-b-2 border-accent' : 'hover:text-text'}`}
            >
              Assigned Staff ({assignedEmployeesList.length})
            </button>
          </div>

          {/* Sub-tab: Properties */}
          {activeSubTab === 'properties' && (
            <div className="flex flex-col gap-4 select-text animate-fade-in">
              <div className="bg-surface-2 border border-border-color rounded-xl p-3 flex items-center justify-between shadow-xs select-none">
                <Badge variant={role.status === 'Active' ? 'success' : 'warning'}>
                  {role.status}
                </Badge>
                <span className="text-[10px] text-text-subtle font-mono">ID: {role.role_id.slice(0, 8)}</span>
              </div>

              <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
                <div className="w-full flex items-center bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none">
                  <div className="flex items-center gap-2">
                    <Info size={14} className="text-accent" />
                    <span>Role Properties</span>
                  </div>
                </div>

                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <Shield size={14} className="text-text-subtle shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-text-subtle font-semibold uppercase">Role Name</span>
                      <span className="font-medium text-text">{role.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar size={14} className="text-text-subtle shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-text-subtle font-semibold uppercase">Created At</span>
                      <span className="font-medium text-text">{new Date(role.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <User size={14} className="text-text-subtle shrink-0" />
                    <div className="flex flex-col sm:col-span-2">
                      <span className="text-[10px] text-text-subtle font-semibold uppercase">Created By</span>
                      <span className="font-mono text-[10px] text-text-muted truncate max-w-[200px]">{role.created_by || 'System Seed'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Permissions Matrix */}
          {activeSubTab === 'permissions' && (
            <div className="flex flex-col gap-4 select-text animate-fade-in max-h-[450px] overflow-y-auto pr-1">
              {role.status !== 'Active' && (
                <div className="bg-warning-subtle text-warning border border-warning rounded-lg p-3 text-xs font-medium">
                  Permissions are read-only because the role is not currently Active.
                </div>
              )}

              {Object.entries(permissionsByCategory).map(([category, items]) => (
                <div key={category} className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-xs">
                  <div className="bg-surface-2 border-b border-border-color px-4 py-2.5 text-xs font-bold text-accent select-none uppercase tracking-wider">
                    {category} Capabilities
                  </div>

                  <div className="divide-y divide-border-color">
                    {items.map(p => {
                      const state = matrixState[p.permission_id] || { enabled: false, scope: 'Own' }
                      return (
                        <div key={p.permission_id} className="p-3 flex items-center justify-between gap-4 text-xs">
                          <div className="flex items-start gap-3 grow">
                            <input
                              type="checkbox"
                              checked={state.enabled}
                              disabled={role.status !== 'Active'}
                              onChange={e => {
                                setMatrixState(prev => ({
                                  ...prev,
                                  [p.permission_id]: {
                                    ...prev[p.permission_id],
                                    enabled: e.target.checked
                                  }
                                }))
                              }}
                              className="mt-0.5 w-3.5 h-3.5 border-border-color rounded focus:ring-accent cursor-pointer"
                            />
                            <div className="flex flex-col">
                              <span className="font-bold text-text">{p.name}</span>
                              <span className="text-[10px] text-text-subtle font-mono mt-0.5">{p.code}</span>
                            </div>
                          </div>

                          {state.enabled && (
                            <div className="shrink-0 w-32 select-none">
                              <Select
                                value={state.scope}
                                disabled={role.status !== 'Active'}
                                onChange={e => {
                                  setMatrixState(prev => ({
                                    ...prev,
                                    [p.permission_id]: {
                                      ...prev[p.permission_id],
                                      scope: e.target.value as ScopeType
                                    }
                                  }))
                                }}
                                required
                              >
                                <option value="Own">Own Records</option>
                                <option value="Team">Team</option>
                                <option value="Department">Department</option>
                                <option value="Organization">Organization</option>
                              </Select>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sub-tab: Assigned Employees */}
          {activeSubTab === 'employees' && (
            <div className="flex flex-col gap-3 select-text animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-bold text-text-subtle uppercase select-none mb-1">
                <Users size={14} className="text-accent" />
                <span>Assigned Staff ({assignedEmployeesList.length})</span>
              </div>

              {assignedEmployeesList.length === 0 ? (
                <div className="border border-border-color rounded-xl p-6 text-center select-none bg-surface">
                  <p className="text-xs text-text-subtle font-medium">No employees holding this role.</p>
                </div>
              ) : (
                <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-xs divide-y divide-border-color">
                  {assignedEmployeesList.map(emp => {
                    const empRoleMapping = employeeRoles.find(er => er.employee_id === emp.employee_id && er.role_id === role.role_id)
                    return (
                      <div key={emp.employee_id} className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div className="flex flex-col">
                          <span className="font-bold text-text">{emp.first_name} {emp.last_name}</span>
                          <span className="text-[10px] text-text-subtle font-mono mt-0.5">{emp.employee_no}</span>
                        </div>

                        {empRoleMapping?.is_primary && (
                          <Badge variant="success">Primary Role</Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </Drawer>

      <ConfirmDialog
        isOpen={isArchiveConfirmOpen}
        onClose={() => setIsArchiveConfirmOpen(false)}
        onConfirm={handleArchive}
        title="Archive Role"
        description={`Are you sure you want to archive the "${role.name}" role? This will lock configuration updates and employee associations.`}
        confirmLabel="Archive"
        variant="danger"
      />
    </>
  )
}

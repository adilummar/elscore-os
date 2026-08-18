'use client'

import * as React from 'react'
import { Calendar, User, Info, Shield, ToggleLeft } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import type { RawPermission } from '@/repositories/PermissionRepository'
import { updatePermissionAction } from './actions'

interface PermissionDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  permission: RawPermission | null
  onUpdateSuccess: () => void
}

export function PermissionDetailsDrawer({
  isOpen,
  onClose,
  permission,
  onUpdateSuccess
}: PermissionDetailsDrawerProps) {
  const toast = useToast()
  const [isUpdating, setIsUpdating] = React.useState(false)

  if (!permission) return null

  const handleToggleStatus = async () => {
    setIsUpdating(true)
    const newStatus = permission.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await updatePermissionAction(permission.permission_id, { status: newStatus })
      if (res.success) {
        toast.success('Permission Status Updated', `Status changed to ${newStatus}.`)
        onUpdateSuccess()
      } else {
        toast.error('Failed to Update', res.error || 'Permission status update failed.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An unexpected error occurred.')
    } finally {
      setIsUpdating(false)
    }
  }

  const drawerFooter = (
    <div className="flex items-center justify-end w-full pt-1 select-none">
      <Button
        variant="primary"
        size="sm"
        className="gap-1.5"
        onClick={handleToggleStatus}
        isLoading={isUpdating}
        disabled={permission.status === 'Archived'}
      >
        <ToggleLeft size={14} />
        <span>{permission.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
      </Button>
    </div>
  )

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={permission.name}
      description="System capability rule definition details."
      footer={drawerFooter}
    >
      <div className="flex flex-col gap-6 select-text">
        {/* Status block */}
        <div className="bg-surface-2 border border-border-color rounded-xl p-3 flex items-center justify-between shadow-xs select-none">
          <Badge variant={permission.status === 'Active' ? 'success' : 'warning'}>
            {permission.status}
          </Badge>
          <span className="text-[10px] text-text-subtle font-mono">Code: {permission.code}</span>
        </div>

        {/* Properties list */}
        <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
          <div className="w-full flex items-center bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none">
            <div className="flex items-center gap-2">
              <Info size={14} className="text-accent" />
              <span>Permission Settings</span>
            </div>
          </div>

          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="flex items-center gap-3">
              <Shield size={14} className="text-text-subtle shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] text-text-subtle font-semibold uppercase">Category</span>
                <span className="font-medium text-text">{permission.category}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar size={14} className="text-text-subtle shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] text-text-subtle font-semibold uppercase">Created At</span>
                <span className="font-medium text-text">{new Date(permission.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User size={14} className="text-text-subtle shrink-0" />
              <div className="flex flex-col sm:col-span-2">
                <span className="text-[10px] text-text-subtle font-semibold uppercase">Created By</span>
                <span className="font-mono text-[10px] text-text-muted truncate max-w-[200px]">System Seed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  )
}

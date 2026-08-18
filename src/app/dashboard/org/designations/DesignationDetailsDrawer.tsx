'use client'

import * as React from 'react'
import { Calendar, User, Info, Briefcase, ShieldAlert, BadgeInfo } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { DesignationWithCount } from './page'
import { updateDesignationAction, archiveDesignationAction } from '../actions'

interface DesignationDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  designation: DesignationWithCount | null
  onUpdateSuccess: () => void
}

export function DesignationDetailsDrawer({
  isOpen,
  onClose,
  designation,
  onUpdateSuccess
}: DesignationDetailsDrawerProps) {
  const toast = useToast()
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = React.useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false)

  if (!designation) return null

  const handleToggleStatus = async () => {
    setIsUpdatingStatus(true)
    const newStatus = designation.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await updateDesignationAction(designation.designation_id, { status: newStatus })
      if (res.success) {
        toast.success('Status Updated', `Designation status successfully set to ${newStatus}.`)
        onUpdateSuccess()
      } else {
        toast.error('Status Update Failed', res.error || 'Failed to update designation status.')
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
      const res = await archiveDesignationAction(designation.designation_id)
      if (res.success) {
        toast.success('Designation Archived', 'Designation status successfully set to Archived.')
        onUpdateSuccess()
        onClose()
      } else {
        toast.error('Archiving Failed', res.error || 'Failed to archive designation.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsUpdatingStatus(false)
      setIsArchiveConfirmOpen(false)
    }
  }

  const drawerFooter = (
    <div className="flex items-center justify-between w-full pt-1 select-none">
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 text-error hover:bg-error-subtle"
        onClick={() => setIsArchiveConfirmOpen(true)}
        disabled={designation.status === 'Archived'}
      >
        <ShieldAlert size={14} />
        <span>Archive Designation</span>
      </Button>

      <Button
        variant="primary"
        size="sm"
        className="gap-1.5"
        onClick={handleToggleStatus}
        isLoading={isUpdatingStatus}
        disabled={designation.status === 'Archived'}
      >
        <Briefcase size={14} />
        <span>{designation.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
      </Button>
    </div>
  )

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title={designation.name}
        description="Designation master position details and audit specifications."
        footer={drawerFooter}
      >
        <div className="flex flex-col gap-6 select-text">
          {/* Status card block */}
          <div className="bg-surface-2 border border-border-color rounded-xl p-3 flex items-center justify-between shadow-xs select-none">
            <div className="flex items-center gap-2">
              <Badge variant={designation.status === 'Active' ? 'success' : 'warning'}>
                {designation.status}
              </Badge>
              <span className="text-[10px] text-text-subtle font-mono">ID: {designation.designation_id.slice(0, 8)}</span>
            </div>
            
            <div className="flex items-center gap-1 text-[11px] font-bold text-text-subtle">
              <BadgeInfo size={13} />
              <span>{designation.employeeCount} Assigned staff</span>
            </div>
          </div>

          {/* Properties Info Block */}
          <div className="border border-border-color rounded-xl bg-surface overflow-hidden shadow-sm">
            <div className="w-full flex items-center justify-between bg-surface-2 border-b border-border-color px-4 py-3 text-xs font-bold text-text uppercase tracking-wider select-none">
              <div className="flex items-center gap-2">
                <Info size={14} className="text-accent" />
                <span>Position Properties</span>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-3">
                <Briefcase size={14} className="text-text-subtle shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Designation Title</span>
                  <span className="font-medium text-text">{designation.name}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar size={14} className="text-text-subtle shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Created At</span>
                  <span className="font-medium text-text">{new Date(designation.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User size={14} className="text-text-subtle shrink-0" />
                <div className="flex flex-col sm:col-span-2">
                  <span className="text-[10px] text-text-subtle font-semibold uppercase">Created By (Session)</span>
                  <span className="font-mono text-[10px] text-text-muted truncate max-w-[200px]">{designation.created_by || 'System Boot'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Drawer>

      <ConfirmDialog
        isOpen={isArchiveConfirmOpen}
        onClose={() => setIsArchiveConfirmOpen(false)}
        onConfirm={handleArchive}
        title="Archive Designation"
        description={`Are you sure you want to archive the designation "${designation.name}"? This will lock the position state. Active employees assigned to it will remain, but no new assignments can be made.`}
        confirmLabel="Archive"
        variant="danger"
      />
    </>
  )
}

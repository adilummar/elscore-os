'use client'

import * as React from 'react'
import { Plus, Check, AlertCircle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import { Alert } from '@/components/ui/Alert'
import type { RawWorkingSchedule } from '@/repositories/WorkingScheduleRepository'
import { createWorkingScheduleAction, updateWorkingScheduleAction } from './actions'
import { useToast } from '@/components/ui/Toast'

interface WorkingScheduleEditorProps {
  isOpen: boolean
  onClose: () => void
  editingSchedule: RawWorkingSchedule | null
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function WorkingScheduleEditor({
  isOpen,
  onClose,
  editingSchedule,
}: WorkingScheduleEditorProps) {
  const toast = useToast()
  const [name, setName] = React.useState('')
  const [scheduleType, setScheduleType] = React.useState('Fixed')
  const [status, setStatus] = React.useState<'Active' | 'Inactive'>('Active')

  const [isSaving, setIsSaving] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (editingSchedule) {
      setName(editingSchedule.name)
      setScheduleType((editingSchedule as any).schedule_type || 'Fixed')
      setStatus(editingSchedule.status as 'Active' | 'Inactive')
    } else {
      setName('')
      setScheduleType('Fixed')
      setStatus('Active')
    }
    setErrorMsg(null)
  }, [editingSchedule, isOpen])



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setErrorMsg(null)

    const payload = {
      name,
      schedule_type: scheduleType,
      status,
    }

    try {
      if (editingSchedule) {
        const res = await updateWorkingScheduleAction(editingSchedule.working_schedule_id, payload)
        if (res.success) {
          toast.success('Schedule Updated', `Successfully updated "${name}".`)
          onClose()
        } else {
          setErrorMsg(res.error || 'Failed to update working schedule.')
        }
      } else {
        const res = await createWorkingScheduleAction(payload)
        if (res.success) {
          toast.success('Schedule Created', `Successfully created schedule "${name}".`)
          onClose()
        } else {
          setErrorMsg(res.error || 'Failed to create working schedule.')
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during submission.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingSchedule ? 'Edit Working Schedule' : 'Create Working Schedule'}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2 select-text">
        {errorMsg && (
          <Alert variant="danger" className="text-xs">
            <div className="flex items-center gap-1">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          </Alert>
        )}

        {/* Schedule Name */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Schedule Name</label>
          <Input
            type="text"
            required
            placeholder="e.g. Standard Shift, Part Time Morning..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Schedule Type */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Schedule Type</label>
          <Select value={scheduleType} onChange={(e) => setScheduleType(e.target.value)}>
            <option value="Fixed">Fixed</option>
            <option value="Flexible">Flexible</option>
            <option value="Shift">Shift</option>
          </Select>
        </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</label>
            <Select value={status} onChange={(e) => setStatus(e.target.value as any)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </div>
        <Button variant="primary" type="submit" disabled={isSaving || !scheduleType} className="mt-2">
          {isSaving ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Create Schedule'}
        </Button>
      </form>
    </Modal>
  )
}

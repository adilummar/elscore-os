'use client'

import * as React from 'react'
import { Calendar, Clock, Plus, Trash2, ShieldAlert, Award, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import type { RawAvailability } from '@/repositories/AvailabilityRepository'
import { updateAvailabilityAction, archiveAvailabilityAction } from './actions'

interface AvailabilityCalendarProps {
  availability: RawAvailability[]
  employeeId: string
  permissionsMap?: Record<string, boolean>
}

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function AvailabilityCalendar({
  availability,
  employeeId,
  permissionsMap = {},
}: AvailabilityCalendarProps) {
  const toast = useToast()
  const canUpdate = permissionsMap['availability.update']

  const [activeSubTab, setActiveSubTab] = React.useState<'weekly' | 'exceptions'>('weekly')

  // Modals
  const [isRecurringModalOpen, setIsRecurringModalOpen] = React.useState(false)
  const [isExceptionModalOpen, setIsExceptionModalOpen] = React.useState(false)

  // Recurring form state
  const [recDay, setRecDay] = React.useState('Monday')
  const [recStart, setRecStart] = React.useState('09:00')
  const [recEnd, setRecEnd] = React.useState('18:00')
  const [recAvailable, setRecAvailable] = React.useState(true)
  const [recNotes, setRecNotes] = React.useState('')

  // Exception form state
  const [excDate, setExcDate] = React.useState('')
  const [excStart, setExcStart] = React.useState('09:00')
  const [excEnd, setExcEnd] = React.useState('18:00')
  const [excAvailable, setExcAvailable] = React.useState(false) // Default exception is unavailable block
  const [excNotes, setExcNotes] = React.useState('')

  const [isSaving, setIsSaving] = React.useState(false)

  // Filter lists
  const recurringSlots = availability.filter(
    (a) => a.availability_type === 'Recurring'
  )
  const exceptionSlots = availability.filter(
    (a) => a.availability_type === 'Exception'
  )

  const handleAddRecurring = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const res = await updateAvailabilityAction({
        type: 'Recurring',
        data: {
          employee_id: employeeId,
          day_of_week: recDay as any,
          start_time: recStart,
          end_time: recEnd,
          is_available: recAvailable,
          notes: recNotes,
        },
      })
      if (res.success) {
        toast.success('Recurring Availability Saved', `Successfully set recurring schedule for ${recDay}.`)
        setIsRecurringModalOpen(false)
        setRecNotes('')
      } else {
        toast.error('Save Failed', res.error || 'Failed to update recurring availability.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddException = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!excDate) {
      toast.error('Validation Error', 'Exception date is required.')
      return
    }
    setIsSaving(true)
    try {
      const res = await updateAvailabilityAction({
        type: 'Exception',
        data: {
          employee_id: employeeId,
          exception_date: excDate,
          start_time: excStart,
          end_time: excEnd,
          is_available: excAvailable,
          notes: excNotes,
        },
      })
      if (res.success) {
        toast.success('Calendar Exception Added', 'Calendar exception successfully registered.')
        setIsExceptionModalOpen(false)
        setExcNotes('')
        setExcDate('')
      } else {
        toast.error('Save Failed', res.error || 'Failed to add exception.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleArchive = async (id: string) => {
    try {
      const res = await archiveAvailabilityAction(id)
      if (res.success) {
        toast.success('Availability Removed', 'Selected slot has been archived.')
      } else {
        toast.error('Operation Failed', res.error || 'Failed to archive slot.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Sub tabs and Add Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex bg-surface-2 p-1 rounded-xl border border-border-color/80 w-fit select-none">
          <button
            type="button"
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'weekly' ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text'
            }`}
            onClick={() => setActiveSubTab('weekly')}
          >
            Weekly Recurring slots
          </button>
          <button
            type="button"
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'exceptions' ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text'
            }`}
            onClick={() => setActiveSubTab('exceptions')}
          >
            Calendar Exceptions
          </button>
        </div>

        {canUpdate && (
          <div className="flex gap-2">
            {activeSubTab === 'weekly' ? (
              <Button variant="primary" size="sm" className="gap-1.5 h-9" onClick={() => setIsRecurringModalOpen(true)}>
                <Plus size={16} />
                <span>Add Weekly Slot</span>
              </Button>
            ) : (
              <Button variant="primary" size="sm" className="gap-1.5 h-9" onClick={() => setIsExceptionModalOpen(true)}>
                <Plus size={16} />
                <span>Add Calendar Exception</span>
              </Button>
            )}
          </div>
        )}
      </div>

      {/* weekly recurring scheduler rendering */}
      {activeSubTab === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {WEEKDAYS.map((day) => {
            const slots = recurringSlots.filter((s) => s.availability_date === day)
            return (
              <Card key={day} className="flex flex-col border border-border-color/50 rounded-xl overflow-hidden p-0 min-h-[300px]">
                <div className="bg-surface-2 border-b border-border-color p-3 text-center">
                  <span className="text-xs font-bold text-text">{day}</span>
                </div>
                <div className="p-3 flex flex-col gap-2.5 flex-1 select-text">
                  {slots.length === 0 ? (
                    <div className="text-[11px] text-text-muted text-center italic my-auto py-8">
                      No slots configured
                    </div>
                  ) : (
                    slots.map((slot) => (
                      <div
                        key={slot.availability_id}
                        className={`group border rounded-lg p-2.5 flex flex-col gap-1.5 transition-all relative ${
                          slot.status === 'Available'
                            ? 'bg-success/5 border-success/20 hover:bg-success/8'
                            : 'bg-danger/5 border-danger/20 hover:bg-danger/8'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-text-subtle flex items-center gap-1">
                            <Clock size={11} className="text-text-muted" />
                            {slot.start_time?.substring(0, 5)} - {slot.end_time?.substring(0, 5)}
                          </span>
                          {canUpdate && (
                            <button
                              type="button"
                              className="text-text-muted hover:text-danger p-0.5 rounded cursor-pointer transition-colors md:opacity-0 group-hover:opacity-100"
                              onClick={() => handleArchive(slot.availability_id)}
                              aria-label="Delete slot"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={slot.status === 'Available' ? 'success' : 'danger'} className="text-[9px] py-0 px-1">
                            {slot.status === 'Available' ? 'AVAILABLE' : 'BLOCKED'}
                          </Badge>
                        </div>
                        {slot.reason && (
                          <span className="text-[9px] text-text-muted truncate" title={slot.reason}>
                            {slot.reason}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* exceptions overrides calendar list */}
      {activeSubTab === 'exceptions' && (
        <Card className="p-0 border border-border-color/60 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-surface-2 border-b border-border-color p-4">
            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
              <Calendar size={14} />
              <span>Registered Override Blocks</span>
            </h4>
          </div>
          <div className="p-4 flex flex-col gap-3 max-h-[500px] overflow-y-auto select-text">
            {exceptionSlots.length === 0 ? (
              <div className="text-center py-12 text-xs text-text-muted italic">
                No calendar exceptions registered. Override slots represent one-off availability overrides (e.g. holidays or leaves).
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {exceptionSlots.map((slot) => (
                  <div
                    key={slot.availability_id}
                    className={`border rounded-xl p-4 flex flex-col gap-3 relative transition-all group ${
                      slot.status === 'Available'
                        ? 'bg-success/5 border-success/20 hover:bg-success/8'
                        : 'bg-danger/5 border-danger/20 hover:bg-danger/8'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant={slot.status === 'Available' ? 'success' : 'danger'} className="text-[10px]">
                        {slot.status === 'Available' ? 'AVAILABLE OVERRIDE' : 'UNAVAILABLE BLOCK'}
                      </Badge>
                      {canUpdate && (
                        <button
                          type="button"
                          className="text-text-muted hover:text-danger p-1 rounded transition-colors cursor-pointer"
                          onClick={() => handleArchive(slot.availability_id)}
                          aria-label="Remove override"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-text">{slot.availability_date}</span>
                      <span className="text-[11px] font-semibold text-text-muted flex items-center gap-1">
                        <Clock size={12} />
                        {slot.start_time?.substring(0, 5)} - {slot.end_time?.substring(0, 5)}
                      </span>
                    </div>
                    {slot.reason && (
                      <p className="text-[10px] text-text-subtle border-t border-border-color/30 pt-2 italic">
                        "{slot.reason}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Modal for Recurring slot creation */}
      <Modal isOpen={isRecurringModalOpen} onClose={() => setIsRecurringModalOpen(false)} title="Add Weekly Availability">
        <form onSubmit={handleAddRecurring} className="flex flex-col gap-4 py-2 select-text">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Day of Week</label>
            <Select value={recDay} onChange={(e) => setRecDay(e.target.value)}>
              {WEEKDAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Start Time</label>
              <Input type="time" value={recStart} onChange={(e) => setRecStart(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">End Time</label>
              <Input type="time" value={recEnd} onChange={(e) => setRecEnd(e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-text cursor-pointer select-none py-2 px-1">
            <Checkbox checked={recAvailable} onChange={(e) => setRecAvailable(e.target.checked)} />
            <span>Mark as Available slot for tutor scheduling</span>
          </label>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Notes</label>
            <Input
              type="text"
              placeholder="e.g. Preferred evening tutor hours..."
              value={recNotes}
              onChange={(e) => setRecNotes(e.target.value)}
            />
          </div>
          <Button variant="primary" type="submit" disabled={isSaving} className="mt-2">
            {isSaving ? 'Saving...' : 'Create Recurring Slot'}
          </Button>
        </form>
      </Modal>

      {/* Modal for Exception calendar overrides */}
      <Modal isOpen={isExceptionModalOpen} onClose={() => setIsExceptionModalOpen(false)} title="Add Calendar Exception Override">
        <form onSubmit={handleAddException} className="flex flex-col gap-4 py-2 select-text">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Override Date</label>
            <Input type="date" value={excDate} onChange={(e) => setExcDate(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Start Time</label>
              <Input type="time" value={excStart} onChange={(e) => setExcStart(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">End Time</label>
              <Input type="time" value={excEnd} onChange={(e) => setExcEnd(e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-text cursor-pointer select-none py-2 px-1">
            <Checkbox checked={excAvailable} onChange={(e) => setExcAvailable(e.target.checked)} />
            <span>Mark as Available slot (checked = available override, unchecked = unavailable block)</span>
          </label>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Notes</label>
            <Input
              type="text"
              placeholder="e.g. Unavailable due to personal holiday..."
              value={excNotes}
              onChange={(e) => setExcNotes(e.target.value)}
            />
          </div>
          <Button variant="primary" type="submit" disabled={isSaving} className="mt-2">
            {isSaving ? 'Saving...' : 'Add Calendar Override'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}

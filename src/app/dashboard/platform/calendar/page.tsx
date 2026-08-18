'use client'

import * as React from 'react'
import { getCalendarAction, updateCalendarAction, addHolidayAction, getHolidaysAction, deleteHolidayAction, updateHolidayAction } from '../actions'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { getUserRoleContext } from '@/app/dashboard/revenue/sales/actions'

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function formatHolidayDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return dateStr
  }
}

export default function BusinessCalendarPage() {
  const [isReadOnly, setIsReadOnly] = React.useState(false)
  const [calendar, setCalendar] = React.useState<any>(null)
  const [holidays, setHolidays] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState('')
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    getUserRoleContext().then(ctx => {
      if (ctx.isSalesCounsellor || ctx.isSalesHead || (!ctx.isCEO && !ctx.roleNames.includes('Operations Manager') && !ctx.roleNames.includes('HR'))) {
        setIsReadOnly(true)
      }
    }).catch(() => setIsReadOnly(true))
  }, [])

  // Calendar form states
  const [workingDays, setWorkingDays] = React.useState<string[]>([])
  const [startTime, setStartTime] = React.useState('09:00')
  const [endTime, setEndTime] = React.useState('18:00')
  const [timeZone, setTimeZone] = React.useState('Asia/Kolkata')
  const [isDirty, setIsDirty] = React.useState(false)

  // Holiday add form
  const [holidayName, setHolidayName] = React.useState('')
  const [holidayDate, setHolidayDate] = React.useState('')
  const [isAddingHoliday, setIsAddingHoliday] = React.useState(false)

  // Holiday edit state
  const [editingHolidayId, setEditingHolidayId] = React.useState<string | null>(null)
  const [editHolidayName, setEditHolidayName] = React.useState('')
  const [editHolidayDate, setEditHolidayDate] = React.useState('')
  const [isEditSaving, setIsEditSaving] = React.useState(false)

  const loadData = async () => {
    setLoading(true)
    setError('')
    const [calRes, holRes] = await Promise.all([
      getCalendarAction(),
      getHolidaysAction()
    ])

    if (calRes.success && calRes.data) {
      setCalendar(calRes.data)
      setWorkingDays(calRes.data.working_days || [])
      // Normalize time to HH:MM for <input type="time">
      setStartTime((calRes.data.office_start_time || '09:00:00').slice(0, 5))
      setEndTime((calRes.data.office_end_time || '18:00:00').slice(0, 5))
      setTimeZone(calRes.data.time_zone || 'Asia/Kolkata')
    } else {
      setError(calRes.error || 'Failed to load business calendar.')
    }

    if (holRes.success && holRes.data) {
      setHolidays(holRes.data)
    }
    setIsDirty(false)
    setLoading(false)
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleToggleDay = (day: string) => {
    setWorkingDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
    setIsDirty(true)
  }

  const handleUpdateCalendar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (workingDays.length === 0) {
      setError('Please select at least one working day.')
      return
    }
    if (!startTime || !endTime) {
      setError('Office start and end times are required.')
      return
    }
    if (startTime >= endTime) {
      setError('Office end time must be after start time.')
      return
    }
    if (!timeZone.trim()) {
      setError('Timezone is required.')
      return
    }

    setError('')
    setSuccess('')
    setIsSaving(true)

    const res = await updateCalendarAction(
      workingDays,
      startTime + ':00',
      endTime + ':00',
      timeZone.trim()
    )

    setIsSaving(false)
    if (res.success) {
      setSuccess('Business calendar updated successfully.')
      setCalendar(res.data)
      setIsDirty(false)
    } else {
      setError(res.error || 'Failed to update calendar.')
    }
  }

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!holidayName.trim()) {
      setError('Holiday name is required.')
      return
    }
    if (!holidayDate) {
      setError('Holiday date is required.')
      return
    }

    setError('')
    setSuccess('')
    setIsAddingHoliday(true)

    const res = await addHolidayAction(holidayName.trim(), holidayDate)
    setIsAddingHoliday(false)

    if (res.success) {
      setSuccess(`Holiday "${holidayName.trim()}" registered successfully.`)
      setHolidayName('')
      setHolidayDate('')
      loadData()
    } else {
      setError(res.error || 'Failed to register holiday.')
    }
  }

  const handleDeleteHoliday = async (holiday: any) => {
    if (!confirm(`Delete holiday "${holiday.name}" (${formatHolidayDate(holiday.holiday_date)})?`)) return
    setError('')
    setSuccess('')
    const res = await deleteHolidayAction(holiday.holiday_id)
    if (res.success) {
      setSuccess(`Holiday "${holiday.name}" deleted.`)
      loadData()
    } else {
      setError(res.error || 'Failed to delete holiday.')
    }
  }

  const handleStartEdit = (holiday: any) => {
    setEditingHolidayId(holiday.holiday_id)
    setEditHolidayName(holiday.name)
    setEditHolidayDate(holiday.holiday_date)
    setError('')
    setSuccess('')
  }

  const handleCancelEdit = () => {
    setEditingHolidayId(null)
    setEditHolidayName('')
    setEditHolidayDate('')
  }

  const handleSaveEdit = async (holidayId: string) => {
    if (!editHolidayName.trim()) {
      setError('Holiday name is required.')
      return
    }
    if (!editHolidayDate) {
      setError('Holiday date is required.')
      return
    }

    setError('')
    setSuccess('')
    setIsEditSaving(true)

    const res = await updateHolidayAction(holidayId, editHolidayName.trim(), editHolidayDate)
    setIsEditSaving(false)

    if (res.success) {
      setSuccess(`Holiday updated successfully.`)
      setEditingHolidayId(null)
      loadData()
    } else {
      setError(res.error || 'Failed to update holiday.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-text-muted">
        Loading Business Calendar configuration...
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl animate-fade-in text-white p-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Business Calendar {isReadOnly ? '(Read Only View)' : 'Settings'}</h1>
        <p className="text-sm text-text-muted">View organizational operational calendar parameters, office hours, and holiday schedules.</p>
      </div>

      {isReadOnly && (
        <div className="p-3 rounded-xl bg-surface border border-border-color/30 text-xs text-amber-300 font-medium flex items-center gap-2">
          <span>Read-Only View: Organizational calendar parameters, office hours, and official holiday registry are managed by HR & Administration.</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-950/60 border border-rose-800 text-rose-300 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Working Configuration Form */}
        <form onSubmit={!isReadOnly ? handleUpdateCalendar : e => e.preventDefault()} className="md:col-span-7 bg-surface border border-border-color/30 rounded-2xl p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text">Calendar Parameters</h2>
            {isDirty && !isReadOnly && (
              <span className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/30 px-2 py-1 rounded-md">
                Unsaved changes
              </span>
            )}
          </div>
          
          {/* Working Days */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-muted">Working Days</span>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map(day => {
                const isActive = workingDays.includes(day)
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={isReadOnly}
                    onClick={!isReadOnly ? () => handleToggleDay(day) : undefined}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      isActive 
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200' 
                        : 'bg-surface-2 border-border-color/30 text-text-muted'
                    } ${isReadOnly ? 'cursor-default opacity-80' : 'hover:text-text hover:border-slate-600'}`}
                  >
                    {day.slice(0, 3)}
                  </button>
                )
              })}
            </div>
            {workingDays.length > 0 && (
              <span className="text-[10px] text-text-subtle">
                Selected: {workingDays.join(', ')}
              </span>
            )}
          </div>

          {/* Office Hours */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-muted">Office Hours</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Start Time"
                type="time"
                value={startTime}
                disabled={isReadOnly}
                onChange={e => { setStartTime(e.target.value); setIsDirty(true) }}
                required
              />
              <Input
                label="End Time"
                type="time"
                value={endTime}
                disabled={isReadOnly}
                onChange={e => { setEndTime(e.target.value); setIsDirty(true) }}
                required
              />
            </div>
          </div>

          {/* Timezone */}
          <Input
            label="Default Timezone"
            value={timeZone}
            disabled={isReadOnly}
            onChange={e => { setTimeZone(e.target.value); setIsDirty(true) }}
            placeholder="e.g. Asia/Kolkata, UTC"
            required
          />

          {!isReadOnly && (
            <div className="flex gap-3">
              <Button type="submit" variant="primary" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Calendar Configurations'}
              </Button>
            </div>
          )}
        </form>

        {/* Holidays Form & List */}
        <div className="md:col-span-5 flex flex-col gap-6">
          {/* Add Holiday Form */}
          {!isReadOnly && (
            <form onSubmit={handleAddHoliday} className="bg-surface border border-border-color/30 rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-lg font-bold text-text">Register Holiday</h2>
              <Input
                label="Holiday Name"
                placeholder="e.g. Independence Day"
                value={holidayName}
                onChange={e => setHolidayName(e.target.value)}
                required
              />
              <Input
                label="Date"
                type="date"
                value={holidayDate}
                onChange={e => setHolidayDate(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="sm" disabled={isAddingHoliday}>
                {isAddingHoliday ? 'Adding...' : 'Add Holiday'}
              </Button>
            </form>
          )}

          {/* Holidays List */}
          <div className="bg-surface border border-border-color/30 rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-text">Holiday Registry ({holidays.length})</h2>
            {holidays.length === 0 ? (
              <p className="text-xs text-text-subtle">No official holidays registered.</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
                {holidays.map(h => (
                  <div key={h.holiday_id} className="flex flex-col gap-2 p-3 bg-surface-3 rounded-xl border border-border-color/30">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-semibold text-text">{h.name}</span>
                        <span className="text-[10px] text-text-muted">{formatHolidayDate(h.holiday_date)}</span>
                      </div>
                      {!isReadOnly && (
                        <div className="flex gap-3 items-center">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(h)}
                            className="text-[10px] font-bold text-sky-500 hover:text-sky-400 hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHoliday(h)}
                            className="text-[10px] font-bold text-rose-500 hover:text-rose-400 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

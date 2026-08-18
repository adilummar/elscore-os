'use client'

import * as React from 'react'
import { Clock, Calendar, AlertCircle, RefreshCw, CheckCircle, CornerDownRight, User } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import type { RawAttendance } from '@/repositories/AttendanceRepository'
import { submitCorrectionAction } from './correctionActions'

interface AttendanceDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  record: RawAttendance | null
  employeeName: string
  permissionsMap?: Record<string, boolean>
}

export function AttendanceDetailsDrawer({
  isOpen,
  onClose,
  record,
  employeeName,
  permissionsMap = {},
}: AttendanceDetailsDrawerProps) {
  const toast = useToast()
  const canCorrect = permissionsMap['attendance.correct']

  // Form states for manual correction
  const [checkInTime, setCheckInTime] = React.useState('')
  const [checkInDate, setCheckInDate] = React.useState('')
  const [breakStartTime, setBreakStartTime] = React.useState('')
  const [breakEndTime, setBreakEndTime] = React.useState('')
  const [checkOutTime, setCheckOutTime] = React.useState('')
  const [checkOutDate, setCheckOutDate] = React.useState('')
  const [reason, setReason] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)
  const [showCorrectionForm, setShowCorrectionForm] = React.useState(false)

  // Initialize form fields when record changes
  React.useEffect(() => {
    if (record) {
      setErrorMsg(null)
      setShowCorrectionForm(false)
      setReason('')

      if (record.check_in_at) {
        const dt = new Date(record.check_in_at)
        setCheckInDate(dt.toISOString().split('T')[0])
        setCheckInTime(dt.toTimeString().split(' ')[0].substring(0, 5))
      } else {
        setCheckInTime('')
        setCheckInDate('')
      }

      if (record.check_out_at) {
        const dt = new Date(record.check_out_at)
        setCheckOutDate(dt.toISOString().split('T')[0])
        setCheckOutTime(dt.toTimeString().split(' ')[0].substring(0, 5))
      } else {
        setCheckOutTime('')
        setCheckOutDate('')
      }
    }
  }, [record])

  if (!record) return null

  const formatDateTime = (isoString: Date | string | null) => {
    if (!isoString) return '-'
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  };

  const formatDate = (isoString: Date | string | null) => {
    if (!isoString) return '-'
    return new Date(isoString).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg(null)

    // Assemble ISO Datetime values
    let check_in_at: string | null = null
    if (checkInDate && checkInTime) {
      check_in_at = new Date(`${checkInDate}T${checkInTime}:00`).toISOString()
    }

    let break_start_at: string | null = null
    if (record.work_date && breakStartTime) {
      break_start_at = new Date(`${record.work_date}T${breakStartTime}:00`).toISOString()
    }

    let break_end_at: string | null = null
    if (record.work_date && breakEndTime) {
      break_end_at = new Date(`${record.work_date}T${breakEndTime}:00`).toISOString()
    }

    let check_out_at: string | null = null
    if (checkOutDate && checkOutTime) {
      check_out_at = new Date(`${checkOutDate}T${checkOutTime}:00`).toISOString()
    }

    try {
      const res = await submitCorrectionAction({
        original_attendance_id: record.attendance_id,
        check_in_at,
        check_out_at,
        remarks: reason,
      })

      if (res.success) {
        toast.success('Correction Submitted', 'Attendance correction has been registered successfully.')
        setShowCorrectionForm(false)
        onClose()
      } else {
        setErrorMsg(res.error || 'Failed to submit correction.')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during submission.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Attendance Details" description={`Detailed daily workspace logs for ${employeeName}`}>
      <div className="flex flex-col gap-6 py-4 overflow-y-auto max-h-[85vh] pr-1">
        {/* Header Summary */}
        <div className="bg-surface-2 border border-border-color/60 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-text-muted">Work Session Status</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-text">{employeeName}</span>
              <Badge
                variant={
                  record.attendance_status === 'Checked Out'
                    ? 'success'
                    : record.attendance_status === 'Checked In' || record.attendance_status === 'Working'
                    ? 'info'
                    : 'warning'
                }
              >
                {record.attendance_status}
              </Badge>
              {!!record.corrected_by && (
                <Badge outline variant="info" className="text-accent border-accent/30 bg-accent/5">
                  CORRECTION
                </Badge>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold text-text-muted">Session Date</span>
            <div className="text-sm font-bold text-text">{formatDate(record.work_date)}</div>
          </div>
        </div>

        {/* Timeline View */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Clock size={14} />
            <span>Workspace Session Timeline</span>
          </h4>

          <div className="relative border-l-2 border-border-color ml-3 pl-6 flex flex-col gap-6 py-2 select-text">
            {/* Check In Block */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 bg-surface border-2 border-primary w-4 h-4 rounded-full flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-primary rounded-full" />
              </span>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-text">Check-in Registered</span>
                </div>
                <span className="text-xs text-text-muted">{formatDateTime(record.check_in_at)}</span>
              </div>
            </div>

            {/* Break Block */}
            {record.break_minutes !== null && (
              <div className="relative">
                <span className="absolute -left-[31px] top-0.5 bg-surface border-2 border-warning w-4 h-4 rounded-full flex items-center justify-center">
                  <span className="w-1.5 h-1.5 bg-warning rounded-full" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-text">Break Activities</span>
                  <div className="flex flex-col gap-1 mt-1 text-xs text-text-muted">
                    <div className="mt-1 font-semibold text-text-subtle">
                      Total Break Duration: {record.break_minutes} mins
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Check Out Block */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 bg-surface border-2 border-success w-4 h-4 rounded-full flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-success rounded-full" />
              </span>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-text">Checkout Completed</span>
                </div>
                <span className="text-xs text-text-muted">{formatDateTime(record.check_out_at)}</span>
                {record.working_minutes !== null && (
                  <div className="mt-1.5 text-xs font-bold text-text-subtle bg-surface-3 py-1 px-2 rounded w-fit border border-border-color/30">
                    Net Working Hours: {(record.working_minutes / 60).toFixed(2)} hrs ({record.working_minutes} mins)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Correction Remarks / Reason */}
        {!!record.corrected_by && record.remarks && (
          <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-accent">
              <AlertCircle size={14} />
              <span>Correction Adjustment Details</span>
            </div>
            <p className="text-xs text-text-subtle italic bg-surface-2 p-2 rounded-lg border border-border-color/40 select-text">
              "{record.remarks}"
            </p>
            <div className="flex items-center gap-1 text-[11px] text-text-muted mt-1 select-text">
              <User size={12} />
              <span>Authorized by manager: {record.corrected_by}</span>
            </div>
          </div>
        )}

        {/* Adjustment / Correction Section */}
        {canCorrect && !record.corrected_by && (
          <div className="border-t border-border-color pt-6 flex flex-col gap-4">
            {!showCorrectionForm ? (
              <Button
                variant="outline"
                className="w-full gap-2 border-dashed border-accent hover:border-accent hover:bg-accent/5 text-accent"
                onClick={() => setShowCorrectionForm(true)}
              >
                <RefreshCw size={14} />
                <span>Adjust Attendance (Submit Correction)</span>
              </Button>
            ) : (
              <form onSubmit={handleCorrectionSubmit} className="bg-surface-2 border border-border-color/80 rounded-xl p-4 flex flex-col gap-4 select-text">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text">New Correction Adjustments</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-text-muted hover:text-text"
                    onClick={() => setShowCorrectionForm(false)}
                    type="button"
                  >
                    Cancel
                  </Button>
                </div>

                {errorMsg && (
                  <Alert variant="danger" className="text-xs">
                    {errorMsg}
                  </Alert>
                )}

                {/* Times Input */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Check-in Date</label>
                    <Input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="min-h-9"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Check-in Time</label>
                    <Input
                      type="time"
                      value={checkInTime}
                      onChange={(e) => setCheckInTime(e.target.value)}
                      className="min-h-9"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Check-out Date</label>
                    <Input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="min-h-9"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Check-out Time</label>
                    <Input
                      type="time"
                      value={checkOutTime}
                      onChange={(e) => setCheckOutTime(e.target.value)}
                      className="min-h-9"
                    />
                  </div>
                </div>

                {/* Reason Text Area */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Reason for Correction</label>
                  <Textarea
                    placeholder="Provide a detailed explanation for this manual correction..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                  />
                </div>

                <Button
                  variant="primary"
                  type="submit"
                  disabled={isSubmitting || reason.trim().length < 10}
                  className="w-full gap-2"
                >
                  <CheckCircle size={14} />
                  <span>{isSubmitting ? 'Submitting...' : 'Apply Adjustment'}</span>
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </Drawer>
  )
}

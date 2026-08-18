'use client'

import * as React from 'react'
import { Check, X, ClipboardList, AlertCircle, Calendar, Clock, MessageSquare } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import type { RawAttendance } from '@/repositories/AttendanceRepository'
import { approveAttendanceAction, rejectAttendanceAction } from './actions'

interface AttendanceApprovalScreenProps {
  pendingCorrections: RawAttendance[]
  employeesMap: Map<string, string> // Maps employee_id -> Display Name
}

export function AttendanceApprovalScreen({
  pendingCorrections,
  employeesMap,
}: AttendanceApprovalScreenProps) {
  const toast = useToast()
  const [rejectingId, setRejectingId] = React.useState<string | null>(null)
  const [rejectReason, setRejectReason] = React.useState('')
  const [isProcessing, setIsProcessing] = React.useState<string | null>(null)

  const handleApprove = async (id: string) => {
    setIsProcessing(id)
    try {
      const res = await approveAttendanceAction(id)
      if (res.success) {
        toast.success('Adjustment Approved', 'The attendance correction was successfully approved.')
      } else {
        toast.error('Approval Failed', res.error || 'Failed to approve correction.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsProcessing(null)
    }
  }

  const handleReject = async (id: string) => {
    if (rejectReason.trim().length < 5) {
      toast.error('Validation Error', 'Please enter a rejection reason of at least 5 characters.')
      return
    }
    setIsProcessing(id)
    try {
      const res = await rejectAttendanceAction(id, rejectReason)
      if (res.success) {
        toast.success('Adjustment Rejected', 'The attendance correction has been rejected.')
        setRejectingId(null)
        setRejectReason('')
      } else {
        toast.error('Rejection Failed', res.error || 'Failed to reject correction.')
      }
    } catch (err: any) {
      toast.error('Error', err.message || 'An error occurred.')
    } finally {
      setIsProcessing(null)
    }
  }

  const formatDateTime = (isoString: string | Date | null) => {
    if (!isoString) return '-'
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (isoString: string | Date | null) => {
    if (!isoString) return '-'
    return new Date(isoString).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
  }

  return (
    <div className="flex flex-col gap-6 select-text">
      <div className="bg-surface-2 border border-border-color p-4 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardList className="text-accent" size={20} />
          <h3 className="text-sm font-bold text-text">Correction Approvals Inbox</h3>
        </div>
        <Badge outline variant="info" className="text-accent border-accent/20 bg-accent/5 font-bold">
          {pendingCorrections.length} Pending Requests
        </Badge>
      </div>

      {pendingCorrections.length === 0 ? (
        <Card className="text-center py-16 flex flex-col items-center justify-center border-dashed border-border-color/60 bg-transparent">
          <AlertCircle size={32} className="text-text-muted mb-3" />
          <h4 className="text-sm font-bold text-text mb-1">Approvals inbox is empty</h4>
          <p className="text-xs text-text-muted max-w-sm">
            All submitted attendance corrections and manually adjusted times have been resolved.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingCorrections.map((corr) => {
            const empName = employeesMap.get(corr.employee_id) || 'Unknown Employee'
            const isSelfRejecting = rejectingId === corr.attendance_id

            return (
              <Card
                key={corr.attendance_id}
                className="border border-border-color/80 rounded-xl overflow-hidden p-0 shadow-sm flex flex-col bg-surface hover:shadow transition-shadow"
              >
                {/* Card Header */}
                <div className="bg-surface-2 border-b border-border-color/60 p-4 flex justify-between items-start">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-text">{empName}</span>
                    <span className="text-[11px] text-text-muted flex items-center gap-1">
                      <Calendar size={12} />
                      Requested for {formatDate(corr.work_date)}
                    </span>
                  </div>
                  <Badge variant="warning" className="text-[10px]">
                    PENDING APPROVAL
                  </Badge>
                </div>

                {/* Card Body */}
                <div className="p-4 flex flex-col gap-4 flex-1">
                  {/* Proposed times display */}
                  <div className="bg-surface-2 border border-border-color/40 rounded-xl p-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold text-text-muted uppercase">Check In</span>
                      <span className="font-semibold text-text flex items-center justify-center gap-1">
                        <Clock size={12} className="text-primary/70" />
                        {formatDateTime(corr.check_in_at)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 border-l border-r border-border-color/50">
                      <span className="text-[10px] font-bold text-text-muted uppercase">Break Duration</span>
                      <span className="font-semibold text-text">
                        {corr.break_minutes !== null ? `${corr.break_minutes}m` : '-'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold text-text-muted uppercase">Check Out</span>
                      <span className="font-semibold text-text flex items-center justify-center gap-1">
                        <Clock size={12} className="text-success/70" />
                        {formatDateTime(corr.check_out_at)}
                      </span>
                    </div>
                  </div>

                  {/* Correction Reason */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
                      <MessageSquare size={11} />
                      Reason for Adjustment
                    </span>
                    <p className="text-xs text-text-subtle bg-surface-2 p-2.5 rounded-lg border border-border-color/40 italic">
                      "{corr.remarks}"
                    </p>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="bg-surface-2 border-t border-border-color/60 p-3 flex flex-col gap-2">
                  {!isSelfRejecting ? (
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isProcessing !== null}
                        onClick={() => setRejectingId(corr.attendance_id)}
                        className="gap-1 hover:border-danger hover:bg-danger/5 hover:text-danger"
                      >
                        <X size={14} />
                        <span>Reject</span>
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={isProcessing !== null}
                        onClick={() => handleApprove(corr.attendance_id)}
                        className="gap-1"
                      >
                        <Check size={14} />
                        <span>{isProcessing === corr.attendance_id ? 'Approving...' : 'Approve'}</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 pt-1 select-text">
                      <Input
                        type="text"
                        placeholder="Reason for rejection (min 5 chars)..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="min-h-9 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isProcessing !== null}
                          onClick={() => {
                            setRejectingId(null)
                            setRejectReason('')
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isProcessing !== null || rejectReason.trim().length < 5}
                          onClick={() => handleReject(corr.attendance_id)}
                          className="gap-1"
                        >
                          <X size={14} />
                          <span>{isProcessing === corr.attendance_id ? 'Processing...' : 'Confirm Reject'}</span>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

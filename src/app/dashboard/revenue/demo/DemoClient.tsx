'use client'

import * as React from 'react'
import {
  Calendar,
  Clock,
  Link2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  Copy,
  CheckCheck,
  RefreshCw,
  Search,
  BookOpen,
  UserCheck,
  Activity,
  X
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import type { DemoWithRelations } from './actions'
import {
  getDemoWorkspaceDataAction,
  assignTutorAction,
  rescheduleDemoAction,
  recordAttendanceAction,
  saveAssessmentAction,
  completeDemoAction,
  updateMeetingLinkAction
} from './actions'

interface DemoClientProps {
  initialDemos: DemoWithRelations[]
  employees: { employee_id: string; first_name: string; last_name: string; employee_no: string }[]
  isReadOnly?: boolean
}

// ─── Status helpers ───────────────────────────────────────────────────────────

function getDemoStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  switch (status?.toLowerCase()) {
    case 'completed': return 'success'
    case 'scheduled': return 'info'
    case 'rescheduled': return 'warning'
    case 'cancelled': return 'danger'
    case 'no_show': return 'danger'
    default: return 'neutral'
  }
}

function getDemoStatusLabel(status: string): string {
  switch (status?.toLowerCase()) {
    case 'no_show': return 'No Show'
    default: return status?.charAt(0).toUpperCase() + status?.slice(1) || '—'
  }
}

// ─── Attendance parser ────────────────────────────────────────────────────────

interface AttendanceData {
  tutor_attended: boolean
  student_attended: boolean
  parent_attended: boolean
  coordinator_attended: boolean
}

function parseAttendance(raw: string | null): AttendanceData {
  if (!raw) return { tutor_attended: false, student_attended: false, parent_attended: false, coordinator_attended: false }
  try { return JSON.parse(raw) }
  catch { return { tutor_attended: false, student_attended: false, parent_attended: false, coordinator_attended: false } }
}

// ─── Summary Cards ────────────────────────────────────────────────────────────

function SummaryCards({ demos }: { demos: DemoWithRelations[] }) {
  const today = new Date().toISOString().split('T')[0]
  const total = demos.length
  const todayDemos = demos.filter(d => d.demo_date === today).length
  const scheduled = demos.filter(d => d.demo_status?.toLowerCase() === 'scheduled' || d.demo_status?.toLowerCase() === 'rescheduled').length
  const completed = demos.filter(d => d.demo_status?.toLowerCase() === 'completed').length
  const pendingTutor = demos.filter(d => !d.tutor_id && d.demo_status?.toLowerCase() !== 'completed' && d.demo_status?.toLowerCase() !== 'cancelled').length

  const stats = [
    { label: 'Today\'s Demos', value: todayDemos, icon: Calendar, color: 'var(--color-accent)', bg: 'var(--color-accent-subtle)' },
    { label: 'Upcoming', value: scheduled, icon: Clock, color: 'var(--color-info)', bg: 'rgba(59, 130, 246, 0.08)' },
    { label: 'Completed', value: completed, icon: CheckCircle2, color: 'var(--color-success)', bg: 'rgba(34, 197, 94, 0.08)' },
    { label: 'Tutor Pending', value: pendingTutor, icon: AlertCircle, color: 'var(--color-warning)', bg: 'rgba(245, 158, 11, 0.08)' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(stat => (
        <div
          key={stat.label}
          className="flex flex-col gap-2 p-4 rounded-xl border border-border-color bg-surface"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">{stat.label}</span>
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: stat.bg }}
            >
              <stat.icon size={14} style={{ color: stat.color }} />
            </div>
          </div>
          <span className="text-2xl font-bold text-text">{stat.value}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Demo Row Item ────────────────────────────────────────────────────────────

function DemoListItem({
  demo,
  isExpanded,
  onToggle,
  employees,
  onRefresh,
  isReadOnly,
}: {
  demo: DemoWithRelations
  isExpanded: boolean
  onToggle: () => void
  employees: DemoClientProps['employees']
  onRefresh: () => void
  isReadOnly?: boolean
}) {
  const toast = useToast()

  // Modal states
  const [isAssignTutorOpen, setIsAssignTutorOpen] = React.useState(false)
  const [isRescheduleOpen, setIsRescheduleOpen] = React.useState(false)
  const [isAttendanceOpen, setIsAttendanceOpen] = React.useState(false)
  const [isAssessmentOpen, setIsAssessmentOpen] = React.useState(false)
  const [isMeetingLinkOpen, setIsMeetingLinkOpen] = React.useState(false)

  // Tutor assignment
  const [selectedTutorId, setSelectedTutorId] = React.useState(demo.tutor_id || '')
  const [meetingLinkForTutor, setMeetingLinkForTutor] = React.useState(demo.meeting_link || '')
  const [assigningSaving, setAssigningSaving] = React.useState(false)

  // Reschedule
  const [newDate, setNewDate] = React.useState(demo.demo_date || '')
  const [newTime, setNewTime] = React.useState(demo.demo_time?.slice(0, 5) || '')
  const [rescheduleReason, setRescheduleReason] = React.useState('')
  const [rescheduleSaving, setRescheduleSaving] = React.useState(false)

  // Attendance
  const parsedAttendance = parseAttendance(demo.attendance)
  const [atTutor, setAtTutor] = React.useState(parsedAttendance.tutor_attended)
  const [atStudent, setAtStudent] = React.useState(parsedAttendance.student_attended)
  const [atParent, setAtParent] = React.useState(parsedAttendance.parent_attended)
  const [atCoord, setAtCoord] = React.useState(parsedAttendance.coordinator_attended)
  const [attendanceSaving, setAttendanceSaving] = React.useState(false)

  // Assessment
  const [strengths, setStrengths] = React.useState(demo.strengths || '')
  const [weaknesses, setWeaknesses] = React.useState(demo.weaknesses || '')
  const [roadmap, setRoadmap] = React.useState(demo.roadmap || '')
  const [recommendation, setRecommendation] = React.useState(demo.recommendation || '')
  const [assessmentSaving, setAssessmentSaving] = React.useState(false)

  // Meeting link
  const [meetingLinkEdit, setMeetingLinkEdit] = React.useState(demo.meeting_link || '')
  const [meetingLinkSaving, setMeetingLinkSaving] = React.useState(false)

  // Complete demo
  const [isCompleting, setIsCompleting] = React.useState(false)

  // Copy meeting link
  const [copied, setCopied] = React.useState(false)
  const handleCopyLink = () => {
    if (demo.meeting_link) {
      navigator.clipboard.writeText(demo.meeting_link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const isCompleted = demo.demo_status?.toLowerCase() === 'completed'
  const isCancelled = demo.demo_status?.toLowerCase() === 'cancelled'
  const isLocked = isCompleted || isCancelled

  const handleAssignTutor = async () => {
    if (!selectedTutorId) return toast.error('Select Tutor', 'Please select a tutor.')
    setAssigningSaving(true)
    const res = await assignTutorAction(demo.demo_id, selectedTutorId, meetingLinkForTutor)
    setAssigningSaving(false)
    if (res.success) {
      toast.success('Tutor Assigned', 'Tutor assignment saved successfully.')
      setIsAssignTutorOpen(false)
      onRefresh()
    } else {
      toast.error('Error', res.error || 'Failed to assign tutor.')
    }
  }

  const handleReschedule = async () => {
    if (!newDate || !newTime) return toast.error('Missing Fields', 'Please enter a new date and time.')
    setRescheduleSaving(true)
    const res = await rescheduleDemoAction(demo.demo_id, newDate, newTime, rescheduleReason)
    setRescheduleSaving(false)
    if (res.success) {
      toast.success('Demo Rescheduled', 'Demo has been rescheduled successfully.')
      setIsRescheduleOpen(false)
      onRefresh()
    } else {
      toast.error('Error', res.error || 'Failed to reschedule demo.')
    }
  }

  const handleSaveAttendance = async () => {
    setAttendanceSaving(true)
    const res = await recordAttendanceAction(demo.demo_id, {
      tutor_attended: atTutor,
      student_attended: atStudent,
      parent_attended: atParent,
      coordinator_attended: atCoord
    })
    setAttendanceSaving(false)
    if (res.success) {
      toast.success('Attendance Saved', 'Attendance has been recorded.')
      setIsAttendanceOpen(false)
      onRefresh()
    } else {
      toast.error('Error', res.error || 'Failed to record attendance.')
    }
  }

  const handleSaveAssessment = async () => {
    if (!roadmap.trim()) return toast.error('Missing Roadmap', 'Please provide a roadmap before saving.')
    if (!recommendation.trim()) return toast.error('Missing Recommendation', 'Please provide a recommendation.')
    setAssessmentSaving(true)
    const res = await saveAssessmentAction(demo.demo_id, { strengths, weaknesses, roadmap, recommendation })
    setAssessmentSaving(false)
    if (res.success) {
      toast.success('Assessment Saved', 'Roadmap and assessment submitted successfully.')
      setIsAssessmentOpen(false)
      onRefresh()
    } else {
      toast.error('Error', res.error || 'Failed to save assessment.')
    }
  }

  const handleSaveMeetingLink = async () => {
    setMeetingLinkSaving(true)
    const res = await updateMeetingLinkAction(demo.demo_id, meetingLinkEdit)
    setMeetingLinkSaving(false)
    if (res.success) {
      toast.success('Meeting Link Updated', 'Meeting link has been saved.')
      setIsMeetingLinkOpen(false)
      onRefresh()
    } else {
      toast.error('Error', res.error || 'Failed to update meeting link.')
    }
  }

  const handleCompleteDemo = async () => {
    setIsCompleting(true)
    const res = await completeDemoAction(demo.demo_id)
    setIsCompleting(false)
    if (res.success) {
      toast.success('Demo Completed', 'Demo has been marked as completed. Student returned to Sales pipeline.')
      onRefresh()
    } else {
      toast.error('Cannot Complete Demo', res.error || 'Completion check failed.')
    }
  }

  const statusVariant = getDemoStatusVariant(demo.demo_status)
  const hasAttendance = !!demo.attendance
  const hasRoadmap = !!demo.roadmap

  return (
    <div className="border border-border-color rounded-xl bg-surface overflow-hidden transition-all duration-200">
      {/* ── Row Header ── */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-surface-2 transition-colors cursor-pointer"
      >
        <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto_auto] gap-x-4 gap-y-1 items-center">
          {/* Student + Subject */}
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-text truncate">{demo.student_name}</span>
            <span className="text-[10px] text-text-muted truncate">
              {demo.lead_no} · {demo.subject}
            </span>
          </div>

          {/* Parent */}
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-medium text-text truncate">{demo.parent_name}</span>
            <span className="text-[10px] text-text-subtle truncate">{demo.parent_phone}</span>
          </div>

          {/* Date/Time */}
          <div className="flex flex-col items-start sm:items-center gap-0.5 min-w-[90px]">
            <span className="text-xs font-bold text-text">
              {demo.demo_date
                ? new Date(demo.demo_date + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
                : '—'
              }
            </span>
            <span className="text-[10px] text-text-muted">{demo.demo_time?.slice(0, 5) || '—'}</span>
          </div>

          {/* Tutor */}
          <div className="hidden sm:flex flex-col items-start gap-0.5 min-w-[110px]">
            <span
              className={`text-xs font-medium ${demo.tutor_id ? 'text-text' : 'text-warning'}`}
            >
              {demo.tutor_name || 'Unassigned'}
            </span>
            <span className="text-[9px] text-text-subtle uppercase tracking-wider">Tutor</span>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant}>{getDemoStatusLabel(demo.demo_status)}</Badge>
          </div>
        </div>

        <div className="text-text-muted flex-shrink-0">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {/* ── Expanded Panel ── */}
      {isExpanded && (
        <div className="border-t border-border-color p-4 flex flex-col gap-5 bg-surface-2/30">

          {/* Info Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <InfoTile label="Demo No" value={demo.demo_no} />
            <InfoTile label="Sales Rep" value={demo.assigned_sales_name || '—'} />
            <InfoTile label="Lead Status" value={demo.lead_status || '—'} />
            <InfoTile
              label="Meeting Link"
              value={
                demo.meeting_link ? (
                  <div className="flex items-center gap-1.5">
                    <a
                      href={demo.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent text-xs underline underline-offset-2 truncate max-w-[150px]"
                      onClick={e => e.stopPropagation()}
                    >
                      Open Link
                    </a>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleCopyLink() }}
                      className="text-text-muted hover:text-accent cursor-pointer"
                    >
                      {copied ? <CheckCheck size={12} className="text-success" /> : <Copy size={12} />}
                    </button>
                  </div>
                ) : <span className="text-warning text-xs">Not set</span>
              }
            />
          </div>

          {/* Checklist Row */}
          <div className="flex flex-wrap gap-3">
            <CheckPill label="Tutor Assigned" done={!!demo.tutor_id} />
            <CheckPill label="Meeting Link" done={!!demo.meeting_link} />
            <CheckPill label="Attendance" done={hasAttendance} />
            <CheckPill label="Roadmap / Assessment" done={hasRoadmap} />
            <CheckPill label="Recommendation" done={!!demo.recommendation} />
          </div>

          {/* Roadmap preview (if submitted) */}
          {demo.roadmap && (
            <div className="bg-surface border border-border-color rounded-lg p-3 flex flex-col gap-2">
              <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Submitted Roadmap</span>
              <p className="text-xs text-text whitespace-pre-wrap">{demo.roadmap}</p>
              {demo.recommendation && (
                <div className="pt-1 border-t border-border-color">
                  <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider">Recommendation: </span>
                  <span className="text-xs text-text">{demo.recommendation}</span>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          {!isLocked && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className={`gap-1.5 h-8 text-xs cursor-pointer ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => setIsAssignTutorOpen(true)}
                disabled={isReadOnly}
              >
                <UserCheck size={12} />
                {demo.tutor_id ? 'Change Tutor' : 'Assign Tutor'}
              </Button>

              <Button
                variant="outline"
                size="sm"
                className={`gap-1.5 h-8 text-xs cursor-pointer ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => setIsMeetingLinkOpen(true)}
                disabled={isReadOnly}
              >
                <Link2 size={12} />
                {demo.meeting_link ? 'Update Link' : 'Add Link'}
              </Button>

              <Button
                variant="outline"
                size="sm"
                className={`gap-1.5 h-8 text-xs cursor-pointer ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => setIsRescheduleOpen(true)}
                disabled={isReadOnly}
              >
                <Calendar size={12} />
                Reschedule
              </Button>

              <Button
                variant="outline"
                size="sm"
                className={`gap-1.5 h-8 text-xs cursor-pointer ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => setIsAttendanceOpen(true)}
                disabled={isReadOnly}
              >
                <ClipboardList size={12} />
                {hasAttendance ? 'Edit Attendance' : 'Record Attendance'}
              </Button>

              <Button
                variant="outline"
                size="sm"
                className={`gap-1.5 h-8 text-xs cursor-pointer ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => setIsAssessmentOpen(true)}
                disabled={isReadOnly}
              >
                <BookOpen size={12} />
                {hasRoadmap ? 'Edit Roadmap' : 'Submit Roadmap'}
              </Button>

              {hasAttendance && hasRoadmap && demo.recommendation && (
                <Button
                  variant="primary"
                  size="sm"
                  className={`gap-1.5 h-8 text-xs cursor-pointer ml-auto ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={handleCompleteDemo}
                  isLoading={isCompleting}
                  disabled={isReadOnly || isCompleting}
                >
                  <CheckCircle2 size={12} />
                  Mark Complete
                </Button>
              )}
            </div>
          )}

          {isCompleted && (
            <div className="flex items-center gap-2 p-3 bg-success/8 rounded-lg border border-success/20 text-success text-xs font-medium">
              <CheckCircle2 size={14} />
              Demo completed. Student has been returned to the Sales pipeline.
            </div>
          )}

          {isCancelled && (
            <div className="flex items-center gap-2 p-3 bg-error/8 rounded-lg border border-error/20 text-error text-xs font-medium">
              <XCircle size={14} />
              This demo has been cancelled.
            </div>
          )}
        </div>
      )}

      {/* ─── Assign Tutor Modal ─── */}
      <Modal
        isOpen={isAssignTutorOpen}
        onClose={() => setIsAssignTutorOpen(false)}
        title="Assign Tutor"
        description={`Assign a tutor for the demo session: ${demo.subject} (${demo.demo_no})`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsAssignTutorOpen(false)} disabled={assigningSaving}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleAssignTutor} isLoading={assigningSaving}>Save Assignment</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Select
            label="Select Tutor"
            value={selectedTutorId}
            onChange={e => setSelectedTutorId(e.target.value)}
            required
          >
            <option value="">— Select employee —</option>
            {employees.map(e => (
              <option key={e.employee_id} value={e.employee_id}>
                {e.first_name} {e.last_name} ({e.employee_no})
              </option>
            ))}
          </Select>
          <Input
            label="Meeting Link (optional)"
            value={meetingLinkForTutor}
            onChange={e => setMeetingLinkForTutor(e.target.value)}
            placeholder="https://meet.google.com/..."
          />
        </div>
      </Modal>

      {/* ─── Meeting Link Modal ─── */}
      <Modal
        isOpen={isMeetingLinkOpen}
        onClose={() => setIsMeetingLinkOpen(false)}
        title="Update Meeting Link"
        description="Set or update the online meeting URL for this demo."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsMeetingLinkOpen(false)} disabled={meetingLinkSaving}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleSaveMeetingLink} isLoading={meetingLinkSaving}>Save Link</Button>
          </>
        }
      >
        <Input
          label="Meeting Link"
          value={meetingLinkEdit}
          onChange={e => setMeetingLinkEdit(e.target.value)}
          placeholder="https://meet.google.com/..."
        />
      </Modal>

      {/* ─── Reschedule Modal ─── */}
      <Modal
        isOpen={isRescheduleOpen}
        onClose={() => setIsRescheduleOpen(false)}
        title="Reschedule Demo"
        description={`Enter a new date and time for demo ${demo.demo_no}.`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsRescheduleOpen(false)} disabled={rescheduleSaving}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleReschedule} isLoading={rescheduleSaving}>Confirm Reschedule</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="New Date"
              type="date"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              required
            />
            <Input
              label="New Time"
              type="time"
              value={newTime}
              onChange={e => setNewTime(e.target.value)}
              required
            />
          </div>
          <Textarea
            label="Reason for Rescheduling"
            value={rescheduleReason}
            onChange={e => setRescheduleReason(e.target.value)}
            placeholder="Briefly explain the reason for the schedule change..."
            rows={2}
          />
        </div>
      </Modal>

      {/* ─── Attendance Modal ─── */}
      <Modal
        isOpen={isAttendanceOpen}
        onClose={() => setIsAttendanceOpen(false)}
        title="Record Attendance"
        description={`Mark attendance for demo ${demo.demo_no} – ${demo.subject}`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsAttendanceOpen(false)} disabled={attendanceSaving}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleSaveAttendance} isLoading={attendanceSaving}>Save Attendance</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {([
            { label: 'Tutor Attended', value: atTutor, set: setAtTutor },
            { label: 'Student Attended', value: atStudent, set: setAtStudent },
            { label: 'Parent Attended', value: atParent, set: setAtParent },
            { label: 'Demo Coordinator Attended', value: atCoord, set: setAtCoord }
          ]).map(({ label, value, set }) => (
            <label
              key={label}
              className="flex items-center justify-between p-3 rounded-lg border border-border-color bg-surface cursor-pointer hover:bg-surface-2 transition-colors select-none"
            >
              <span className="text-sm font-medium text-text">{label}</span>
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={value}
                  onChange={e => set(e.target.checked)}
                />
                <div className={`w-10 h-5 rounded-full transition-colors ${value ? 'bg-accent' : 'bg-surface-3'}`} />
                <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${value ? 'translate-x-5' : ''}`} />
              </div>
            </label>
          ))}
        </div>
      </Modal>

      {/* ─── Assessment & Roadmap Modal ─── */}
      <Modal
        isOpen={isAssessmentOpen}
        onClose={() => setIsAssessmentOpen(false)}
        title="Submit Assessment & Roadmap"
        description={`Provide academic evaluation and learning roadmap for ${demo.student_name}.`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsAssessmentOpen(false)} disabled={assessmentSaving}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleSaveAssessment} isLoading={assessmentSaving}>Submit Roadmap</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider border-b border-border-color pb-1">
            Student Assessment
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              label="Student Strengths"
              value={strengths}
              onChange={e => setStrengths(e.target.value)}
              placeholder="Topics the student is strong at, learning ability..."
              rows={3}
            />
            <Textarea
              label="Student Weaknesses"
              value={weaknesses}
              onChange={e => setWeaknesses(e.target.value)}
              placeholder="Areas needing improvement, knowledge gaps..."
              rows={3}
            />
          </div>

          <span className="text-[10px] font-bold text-accent uppercase tracking-wider border-b border-border-color pb-1 mt-1">
            Learning Roadmap
          </span>
          <Textarea
            label="Suggested Study Plan & Roadmap *"
            value={roadmap}
            onChange={e => setRoadmap(e.target.value)}
            placeholder="Recommended topics, weekly class count, expected duration, preferred timings..."
            rows={4}
            required
          />
          <Textarea
            label="Tutor Recommendation *"
            value={recommendation}
            onChange={e => setRecommendation(e.target.value)}
            placeholder="e.g. Recommended to join. Suggested tutor: [name]. Weekly classes: 3. Duration: 6 months..."
            rows={3}
            required
          />
        </div>
      </Modal>
    </div>
  )
}

// ─── Helper UI ────────────────────────────────────────────────────────────────

function InfoTile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] font-bold text-text-subtle uppercase tracking-wider">{label}</span>
      <div className="text-xs font-medium text-text">{value || '—'}</div>
    </div>
  )
}

function CheckPill({ label, done }: { label: string; done: boolean }) {
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${done ? 'border-success/30 bg-success/8 text-success' : 'border-border-color bg-surface text-text-subtle'}`}>
      {done ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
      {label}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function DemoClient({ initialDemos, employees, isReadOnly = false }: DemoClientProps) {
  const toast = useToast()
  const [demos, setDemos] = React.useState<DemoWithRelations[]>(initialDemos)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  // Filter state
  const [searchQuery, setSearchQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('')
  const [dateFilter, setDateFilter] = React.useState('')

  const handleRefresh = async () => {
    setIsRefreshing(true)
    const res = await getDemoWorkspaceDataAction()
    setIsRefreshing(false)
    if (res.success) {
      setDemos(res.demos)
    } else {
      toast.error('Refresh Failed', res.error || 'Could not refresh demos.')
    }
  }

  // Filtering
  const today = new Date().toISOString().split('T')[0]
  const filtered = demos.filter(d => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (
        !d.student_name?.toLowerCase().includes(q) &&
        !d.parent_name?.toLowerCase().includes(q) &&
        !d.demo_no?.toLowerCase().includes(q) &&
        !d.subject?.toLowerCase().includes(q) &&
        !d.tutor_name?.toLowerCase().includes(q)
      ) return false
    }
    if (statusFilter && d.demo_status?.toLowerCase() !== statusFilter.toLowerCase()) return false
    if (dateFilter === 'today' && d.demo_date !== today) return false
    if (dateFilter === 'upcoming' && (d.demo_date < today)) return false
    if (dateFilter === 'past' && (d.demo_date >= today)) return false
    return true
  })

  // Group: Upcoming first, then completed, then cancelled
  const upcoming = filtered.filter(d => !['completed', 'cancelled'].includes(d.demo_status?.toLowerCase()))
  const completed = filtered.filter(d => d.demo_status?.toLowerCase() === 'completed')
  const cancelled = filtered.filter(d => d.demo_status?.toLowerCase() === 'cancelled')
  const sortedDemos = [
    ...upcoming.sort((a, b) => a.demo_date.localeCompare(b.demo_date)),
    ...completed.sort((a, b) => b.demo_date.localeCompare(a.demo_date)),
    ...cancelled.sort((a, b) => b.demo_date.localeCompare(a.demo_date))
  ]

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            Demo Management
          </h1>
          <p className="text-sm text-text-muted select-text">
            Receive demo requests from Sales, assign tutors, schedule meetings, and submit academic roadmaps.
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2 shrink-0 h-9 cursor-pointer"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <SummaryCards demos={demos} />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Search by student, parent, subject, tutor..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-border-color bg-surface text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="h-9 px-3 text-xs rounded-lg border border-border-color bg-surface text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="rescheduled">Rescheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no_show">No Show</option>
        </select>

        <select
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          className="h-9 px-3 text-xs rounded-lg border border-border-color bg-surface text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 cursor-pointer"
        >
          <option value="">All Dates</option>
          <option value="today">Today</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      </div>

      {/* Results count */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-subtle">
          Showing <span className="font-semibold text-text">{sortedDemos.length}</span> of {demos.length} demos
        </span>
        {(searchQuery || statusFilter || dateFilter) && (
          <button
            className="text-xs text-accent hover:underline cursor-pointer"
            onClick={() => { setSearchQuery(''); setStatusFilter(''); setDateFilter('') }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Demo List */}
      {sortedDemos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <div className="w-12 h-12 rounded-xl bg-surface-2 flex items-center justify-center">
            <Activity size={22} className="text-text-subtle" />
          </div>
          <p className="text-sm font-medium text-text-muted">
            {demos.length === 0 ? 'No demo sessions found.' : 'No demos match your filters.'}
          </p>
          <p className="text-xs text-text-subtle max-w-xs">
            {demos.length === 0
              ? 'Demo requests will appear here once Sales submits a demo booking.'
              : 'Try adjusting the search or filter options.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sortedDemos.map(demo => (
            <DemoListItem
              key={demo.demo_id}
              demo={demo}
              isExpanded={expandedId === demo.demo_id}
              onToggle={() => setExpandedId(expandedId === demo.demo_id ? null : demo.demo_id)}
              employees={employees}
              onRefresh={handleRefresh}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      )}
    </div>
  )
}

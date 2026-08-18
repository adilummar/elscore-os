'use client'

import * as React from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
  Phone,
  Mail,
  Plus,
  Trash2,
  Edit,
  ChevronDown,
  ChevronUp,
  FileText,
  Calendar,
  DollarSign,
  Activity,
  UserCheck,
  Search,
  Filter,
  ArrowLeft,
  Copy,
  ExternalLink,
  Briefcase,
  Clock,
  Printer,
  TrendingUp,
  Target,
  MessageSquare,
  CheckCircle2,
  Loader2,
  Check,
  AlertTriangle,
  X,
  FileSpreadsheet,
  Pin
} from 'lucide-react'

import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Divider } from '@/components/ui/Divider'
import { useToast } from '@/components/ui/Toast'

import { LeadStatus } from '@/lib/constants/leadStatus'
import { getLeadStatusVariant, getLeadPriorityVariant } from '@/lib/leadUtils'
import type { RawLead, Lead } from '@/repositories/LeadRepository'
import type { SalesWorkspaceData, PipelineStageCount, SalesPerformanceMetrics } from '@/services/SalesService'
import type { GradeOption, SyllabusOption } from '@/lib/constants/academicOptions'
import {
  getSalesWorkspaceDataAction,
  getLeadWorkspaceDataAction,
  updateLeadPipelineStageAction,
  updateParentInfoAction,
  saveStudentInfoAction,
  deleteStudentAction,
  saveFollowupAction,
  updateFollowupStatusAction,
  saveDemoAction,
  logCommunicationAction,
  addLeadNoteAction,
  deleteLeadNoteAction,
  togglePinNoteAction,
  reassignLeadAction,
  registerReferralLeadAction,
  updateLeadPriorityAction,
  toggleCounsellorStatusAction,
  resetRoundRobinQueueAction
} from './actions'

interface SalesClientProps {
  initialWorkspaceData: SalesWorkspaceData
  employees: any[]
  grades: GradeOption[]
  syllabus: SyllabusOption[]
}

export function SalesClient({
  initialWorkspaceData,
  employees,
  grades,
  syllabus
}: SalesClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const toast = useToast()

  // State Management
  const [workspaceData, setWorkspaceData] = React.useState<SalesWorkspaceData>(initialWorkspaceData)
  const [userContext, setUserContext] = React.useState<any>(null)
  const [activeTab, setActiveTab] = React.useState<'dashboard' | 'directory' | 'reports'>('dashboard')
  const [dashboardFilterMode, setDashboardFilterMode] = React.useState<'priority' | 'todayFollowups' | 'overdueFollowups' | 'todayDemos' | 'activeOpportunities' | 'myAssigned'>('priority')
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null)
  const [leadDetails, setLeadDetails] = React.useState<any>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isWorkspaceLoading, setIsWorkspaceLoading] = React.useState(false)

  // Derived Access Flags
  const isReadOnly = !!(userContext?.isMarketing || userContext?.isExecManager)
  const isCounsellor = !!(userContext?.isSalesCounsellor && !userContext?.isCEO && !userContext?.isSalesHead)
  const isMgmt = !!(userContext?.isCEO || userContext?.isSalesHead)

  // Filtering & Quick Actions State
  const [searchQuery, setSearchQuery] = React.useState('')
  const [filterMode, setFilterMode] = React.useState<'all' | 'my' | 'today' | 'lost' | 'archived'>('all')
  const [filterSource, setFilterSource] = React.useState('all')
  const [filterCounsellor, setFilterCounsellor] = React.useState('all')
  const [filterStage, setFilterStage] = React.useState('all')

  // Modals States
  const [isStudentModalOpen, setIsStudentModalOpen] = React.useState(false)
  const [editingStudent, setEditingStudent] = React.useState<any>(null)
  
  const [isFollowupModalOpen, setIsFollowupModalOpen] = React.useState(false)
  const [editingFollowup, setEditingFollowup] = React.useState<any>(null)

  const [isDemoModalOpen, setIsDemoModalOpen] = React.useState(false)
  const [editingDemo, setEditingDemo] = React.useState<any>(null)

  const [isLogCallModalOpen, setIsLogCallModalOpen] = React.useState(false)
  const [logCallType, setLogCallType] = React.useState<'Call' | 'WhatsApp'>('Call')
  const [logCallRemarks, setLogCallRemarks] = React.useState('')

  // Register Referral Lead state
  const [isReferralModalOpen, setIsReferralModalOpen] = React.useState(false)
  const [refParentName, setRefParentName] = React.useState('')
  const [refPhone, setRefPhone] = React.useState('')
  const [refEmail, setRefEmail] = React.useState('')
  const [refStudentName, setRefStudentName] = React.useState('')
  const [refGradeId, setRefGradeId] = React.useState('')
  const [refSyllabusId, setRefSyllabusId] = React.useState('')
  const [refAssignedTo, setRefAssignedTo] = React.useState('')
  const [isSubmittingReferral, setIsSubmittingReferral] = React.useState(false)

  const handleRegisterReferral = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!refParentName.trim()) {
      toast.error('Validation Error', 'Guardian / Parent Name is required.')
      return
    }
    if (!refPhone.trim()) {
      toast.error('Validation Error', 'Phone Number is required.')
      return
    }
    if (!refAssignedTo) {
      toast.error('Validation Error', 'Please select an assigned Sales Counsellor.')
      return
    }

    setIsSubmittingReferral(true)
    const res = await registerReferralLeadAction({
      parent_name: refParentName.trim(),
      phone_number: refPhone.trim(),
      email: refEmail.trim() || undefined,
      student_name: refStudentName.trim() || undefined,
      grade_id: refGradeId || undefined,
      syllabus_id: refSyllabusId || undefined,
      assigned_to: refAssignedTo
    })
    setIsSubmittingReferral(false)

    if (res.success) {
      toast.success('Referral Registered', 'Referral lead successfully registered and assigned to pipeline.')
      setIsReferralModalOpen(false)
      setRefParentName('')
      setRefPhone('')
      setRefEmail('')
      setRefStudentName('')
      setRefGradeId('')
      setRefSyllabusId('')
      setRefAssignedTo('')
      const refreshRes = await getSalesWorkspaceDataAction()
      if (refreshRes.success && refreshRes.data) {
        setWorkspaceData(refreshRes.data)
      }
    } else {
      toast.error('Registration Failed', res.error || 'Failed to register referral lead.')
    }
  }

  const [activeReport, setActiveReport] = React.useState<string>('Sales Dashboard')

  // ── Stable reference timestamp — created once on first render, never re-created ──
  // Using useRef prevents a new Date() being called on every re-render (server value vs
  // client value would differ and cause hydration mismatches).
  const nowRef = React.useRef(new Date())
  const dashboardNow = nowRef.current
  const dashboardTodayStr = dashboardNow.toISOString().split('T')[0]
  // Stable date string for report headers — ISO format is locale-independent
  const reportDateStr = dashboardTodayStr

  const dashboardFilteredQueues = React.useMemo(() => {
    const now = dashboardNow
    const todayStr = dashboardTodayStr
    return {
      todayFollowups: workspaceData.leads.filter(l =>
        l.status === 'active' &&
        l.next_followup_date &&
        l.next_followup_date.startsWith(todayStr)
      ),
      overdueFollowups: workspaceData.leads.filter(l =>
        l.status === 'active' &&
        l.next_followup_date &&
        new Date(l.next_followup_date) < now &&
        l.lead_status !== LeadStatus.ACADEMIC_HANDOVER &&
        l.lead_status !== LeadStatus.PAID
      ),
      todayDemos: workspaceData.leads.filter(l =>
        workspaceData.activities.todayDemos.some(d => d.lead_id === l.lead_id)
      ),
      activeOpportunities: workspaceData.leads.filter(l =>
        l.status === 'active' &&
        ![LeadStatus.PAID, LeadStatus.ACADEMIC_HANDOVER, LeadStatus.LOST, LeadStatus.JUNK, LeadStatus.NOT_INTERESTED].includes(l.lead_status as any)
      ),
      myAssigned: workspaceData.leads.filter(l =>
        l.status === 'active' &&
        l.assigned_sales_id === userContext?.employeeId
      )
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceData, userContext])

  const activeDashboardQueue = React.useMemo(() => {
    switch (dashboardFilterMode) {
      case 'todayFollowups':
        return { title: "Today's Follow-ups", list: dashboardFilteredQueues.todayFollowups }
      case 'overdueFollowups':
        return { title: "Overdue Follow-ups", list: dashboardFilteredQueues.overdueFollowups }
      case 'todayDemos':
        return { title: "Today's Demos", list: dashboardFilteredQueues.todayDemos }
      case 'activeOpportunities':
        return { title: "Active Opportunities", list: dashboardFilteredQueues.activeOpportunities }
      case 'myAssigned':
        return { title: "My Assigned Leads", list: dashboardFilteredQueues.myAssigned }
      case 'priority':
      default:
        return { title: "Today's Priority Queue", list: workspaceData.priorityQueue }
    }
  }, [dashboardFilterMode, dashboardFilteredQueues, workspaceData.priorityQueue])

  // Form Field States
  // Parent
  const [parentName, setParentName] = React.useState('')
  const [parentPhone, setParentPhone] = React.useState('')
  const [parentAltPhone, setParentAltPhone] = React.useState('')
  const [parentWhatsApp, setParentWhatsApp] = React.useState('')
  const [parentEmail, setParentEmail] = React.useState('')
  const [parentCountry, setParentCountry] = React.useState('IN')
  const [parentTimezone, setParentTimezone] = React.useState('Asia/Kolkata')
  const [parentContactTime, setParentContactTime] = React.useState('')

  // Student Form
  const [studentName, setStudentName] = React.useState('')
  const [studentGrade, setStudentGrade] = React.useState('')
  const [studentCurriculum, setStudentCurriculum] = React.useState('')
  const [studentSubjects, setStudentSubjects] = React.useState('')
  const [studentTiming, setStudentTiming] = React.useState('')
  const [studentProblems, setStudentProblems] = React.useState('')
  const [studentConcerns, setStudentConcerns] = React.useState('')

  // Followup Form
  const [followupDate, setFollowupDate] = React.useState('')
  const [followupTime, setFollowupTime] = React.useState('')
  const [followupReminder, setFollowupReminder] = React.useState('15m')
  const [followupPriority, setFollowupPriority] = React.useState<'low' | 'medium' | 'high'>('medium')
  const [followupRemarks, setFollowupRemarks] = React.useState('')

  // Demo Form
  const [demoStudent, setDemoStudent] = React.useState('')
  const [demoSubject, setDemoSubject] = React.useState('')
  const [demoDate, setDemoDate] = React.useState('')
  const [demoTime, setDemoTime] = React.useState('')
  const [demoTutor, setDemoTutor] = React.useState('')
  const [demoMode, setDemoMode] = React.useState<'Online' | 'Offline'>('Online')
  const [demoLink, setDemoLink] = React.useState('')
  const [demoRemarks, setDemoRemarks] = React.useState('')
  const [demoStatus, setDemoStatus] = React.useState<'scheduled' | 'completed' | 'cancelled' | 'rescheduled' | 'no_show'>('scheduled')
  const [demoResult, setDemoResult] = React.useState<'Interested' | 'Need Time' | 'Not Interested' | ''>('')

  // Notes Form
  const [noteTitle, setNoteTitle] = React.useState('')
  const [noteBody, setNoteBody] = React.useState('')

  // Refresh client data bundle
  const refreshData = async (silent: boolean = false) => {
    if (!silent) setIsLoading(true)
    const res = await getSalesWorkspaceDataAction()
    if (res.success && res.data) {
      setWorkspaceData(res.data)
      setUserContext(res.userContext)
      
      // Keep workspace lead details fresh if one is active
      if (selectedLead) {
        const freshLead = res.data.leads.find((l: any) => l.lead_id === selectedLead.lead_id)
        if (freshLead) {
          setSelectedLead(freshLead)
          await loadLeadWorkspaceDetails(freshLead.lead_id, freshLead.parent_id, silent)
        }
      }
    }
    if (!silent) setIsLoading(false)
  }

  // Load context user on mount
  React.useEffect(() => {
    refreshData()
  }, [])

  const urlLeadId = searchParams.get('leadId')
  const urlParentId = searchParams.get('parentId')

  // Sync selectedLead state with URL parameters for robust back/forward and refresh support
  React.useEffect(() => {
    if (urlLeadId && urlParentId) {
      // Find matching lead in local state or fallback
      const allLeads = workspaceData?.leads || []
      const foundLead = allLeads.find((l: any) => l.lead_id === urlLeadId)
      if (foundLead) {
        setSelectedLead(foundLead)
        loadLeadWorkspaceDetails(urlLeadId, urlParentId)
      } else {
        // Construct dummy lead to query it from server action
        setSelectedLead({ lead_id: urlLeadId, parent_id: urlParentId } as any)
        loadLeadWorkspaceDetails(urlLeadId, urlParentId)
      }
    } else {
      setSelectedLead(null)
      setLeadDetails(null)
    }
  // Only re-run when URL param STRINGS change — NOT on every render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlLeadId, urlParentId])

  // Dynamic Workspace Loader — calls server action to avoid using server-only Supabase client in browser
  const loadLeadWorkspaceDetails = async (leadId: string, parentId: string, silent: boolean = false) => {
    if (!silent) setIsWorkspaceLoading(true)
    try {
      const res = await getLeadWorkspaceDataAction(leadId, parentId)

      if (!res.success || !res.data) {
        toast.error('Load Error', res.error || 'Failed to retrieve Lead Workspace details.')
        return
      }

      const { parent, parentMetadata, students, demos, history, assignments, empNameMap } = res.data

      setLeadDetails({
        parent,
        parentMetadata,
        students,
        demos,
        history,
        assignments,
        empNameMap
      })

      // Hydrate form field states
      if (parent) {
        setParentName(parent.parent_name)
        setParentPhone(parent.phone_number)
        setParentWhatsApp(parent.whatsapp_number || '')
        setParentEmail(parent.email || '')
        setParentCountry(parent.country)
        setParentAltPhone(parentMetadata.altPhone)
        setParentTimezone(parentMetadata.tz)
        setParentContactTime(parentMetadata.prefContactTime)
      }

    } catch (err: any) {
      toast.error('Load Error', 'Failed to retrieve Lead Workspace details.')
    } finally {
      if (!silent) setIsWorkspaceLoading(false)
    }
  }

  // Open Lead Workspace Screen
  const handleOpenLeadWorkspace = async (lead: Lead) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('leadId', lead.lead_id)
    params.set('parentId', lead.parent_id)
    router.push(`${pathname}?${params.toString()}`)
  }

  // Back to main screen
  const handleCloseLeadWorkspace = () => {
    router.push(pathname)
    refreshData()
  }

  // Contact actions click handlers (logs Call/WhatsApp)
  const handleInitiateWhatsApp = (phoneNumber: string, leadId: string) => {
    // Open in new tab
    const cleanNum = phoneNumber.replace(/[^0-9]/g, '')
    window.open(`https://wa.me/${cleanNum}`, '_blank')

    // Prompt call log Modal
    setLogCallType('WhatsApp')
    setLogCallRemarks('Opened WhatsApp chat with parent.')
    setIsLogCallModalOpen(true)
  }

  const handleInitiateCall = (phoneNumber: string, leadId: string) => {
    window.location.href = `tel:${phoneNumber}`
    
    // Prompt call log modal
    setLogCallType('Call')
    setLogCallRemarks('Initiated call to parent.')
    setIsLogCallModalOpen(true)
  }

  const handleCopyNumber = (phoneNumber: string) => {
    navigator.clipboard.writeText(phoneNumber)
    toast.success('Copied', 'Phone number copied to clipboard.')
  }

  // Handlers for Parent profile save
  const handleSaveParentInfo = async () => {
    if (!selectedLead || !leadDetails?.parent) return
    setIsWorkspaceLoading(true)
    const res = await updateParentInfoAction(selectedLead.lead_id, selectedLead.parent_id, {
      parent_name: parentName,
      phone_number: parentPhone,
      whatsapp_number: parentWhatsApp,
      email: parentEmail,
      country: parentCountry,
      alternative_phone: parentAltPhone,
      timezone: parentTimezone,
      preferred_contact_time: parentContactTime
    })
    if (res.success) {
      toast.success('Parent Info Saved', 'Guardian details successfully synchronized.')
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Save Failed', res.error || 'Could not update parent info.')
    }
    setIsWorkspaceLoading(false)
  }

  // Handlers for Student info
  const handleOpenStudentModal = (student: any = null) => {
    if (student) {
      setEditingStudent(student)
      setStudentName(student.student_name)
      setStudentGrade(student.grade_id || '')
      setStudentCurriculum(student.syllabus_id || '')

      let req = '', timing = '', prob = '', concerns = ''
      if (student.remarks) {
        try {
          const parsed = JSON.parse(student.remarks)
          req = parsed.subjects_required || ''
          timing = parsed.preferred_timing || ''
          prob = parsed.learning_problems || ''
          concerns = parsed.parent_concerns || ''
        } catch {}
      }
      setStudentSubjects(req)
      setStudentTiming(timing)
      setStudentProblems(prob)
      setStudentConcerns(concerns)
    } else {
      setEditingStudent(null)
      setStudentName('')
      setStudentGrade('')
      setStudentCurriculum('')
      setStudentSubjects('')
      setStudentTiming('')
      setStudentProblems('')
      setStudentConcerns('')
    }
    setIsStudentModalOpen(true)
  }

  const handleSaveStudent = async () => {
    if (!selectedLead) return
    if (!studentName.trim()) {
      toast.error('Required Field', 'Please provide student name.')
      return
    }
    const resolvedParentId = leadDetails?.parent?.parent_id || selectedLead.parent_id
    if (!resolvedParentId) {
      toast.error('Data Error', 'No active parent ID associated with this lead.')
      return
    }
    setIsWorkspaceLoading(true)
    const res = await saveStudentInfoAction(selectedLead.lead_id, resolvedParentId, editingStudent?.student_id || null, {
      student_name: studentName,
      grade_id: studentGrade || undefined,
      syllabus_id: studentCurriculum || undefined,
      subjects_required: studentSubjects,
      preferred_timing: studentTiming,
      learning_problems: studentProblems,
      parent_concerns: studentConcerns
    })
    if (res.success) {
      toast.success('Student Profile Saved', 'Student details successfully updated.')
      setIsStudentModalOpen(false)
      await loadLeadWorkspaceDetails(selectedLead.lead_id, resolvedParentId)
    } else {
      toast.error('Save Failed', res.error || 'Could not update student.')
    }
    setIsWorkspaceLoading(false)
  }

  const handleDeleteStudent = async (studentId: string) => {
    if (!selectedLead) return
    if (!confirm('Are you sure you want to delete this student record?')) return
    setIsWorkspaceLoading(true)
    const res = await deleteStudentAction(selectedLead.lead_id, studentId)
    if (res.success) {
      toast.success('Student Removed', 'Student profile deleted.')
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Delete Failed', res.error || 'Could not remove student.')
    }
    setIsWorkspaceLoading(false)
  }

  // Handlers for Pipeline Transitions
  const handleTransitionPipeline = async (stage: string) => {
    if (!selectedLead) return

    const previousStatus = selectedLead.lead_status

    // Optimistic UI update — show new stage instantly on both the sidebar and main board
    setSelectedLead(prev => prev ? { ...prev, lead_status: stage as any } : null)
    setWorkspaceData((prev: any) => ({
      ...prev,
      leads: prev.leads.map((l: any) => l.lead_id === selectedLead.lead_id ? { ...l, lead_status: stage } : l)
    }))

    const res = await updateLeadPipelineStageAction(selectedLead.lead_id, stage)
    if (res.success) {
      toast.success('Pipeline Updated', `Lead moved to "${stage}".`)
      // Refresh timeline history and pipeline counts (background, non-blocking)
      refreshData(true)
    } else {
      // Revert optimistic update on failure
      setSelectedLead(prev => prev ? { ...prev, lead_status: previousStatus } : null)
      setWorkspaceData((prev: any) => ({
        ...prev,
        leads: prev.leads.map((l: any) => l.lead_id === selectedLead.lead_id ? { ...l, lead_status: previousStatus } : l)
      }))
      toast.error('Transition Failed', res.error || 'Could not update pipeline stage.')
    }
  }

  // Handlers for Followups
  const handleOpenFollowupModal = (followup: any = null) => {
    if (followup) {
      setEditingFollowup(followup)
      setFollowupDate(followup.followup_date)
      setFollowupTime(followup.followup_time)
      setFollowupReminder(followup.reminder)
      setFollowupPriority(followup.priority)
      setFollowupRemarks(followup.remarks)
    } else {
      setEditingFollowup(null)
      setFollowupDate('')
      setFollowupTime('')
      setFollowupReminder('15m')
      setFollowupPriority('medium')
      setFollowupRemarks('')
    }
    setIsFollowupModalOpen(true)
  }

  const handleSaveFollowup = async () => {
    if (!selectedLead || !followupDate || !followupTime) {
      toast.error('Missing Details', 'Please complete follow-up date and time.')
      return
    }
    setIsWorkspaceLoading(true)
    const res = await saveFollowupAction(selectedLead.lead_id, {
      id: editingFollowup?.id,
      followup_date: followupDate,
      followup_time: followupTime,
      reminder: followupReminder,
      priority: followupPriority,
      remarks: followupRemarks,
      status: editingFollowup?.status
    })
    if (res.success) {
      toast.success('Follow-up Scheduled', 'Calendar follow-up scheduled successfully.')
      setIsFollowupModalOpen(false)
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Scheduling Failed', res.error || 'Could not save follow-up.')
    }
    setIsWorkspaceLoading(false)
  }

  const handleUpdateFollowupStatus = async (followupId: string, status: 'Completed' | 'Cancelled') => {
    if (!selectedLead) return
    setIsWorkspaceLoading(true)
    const res = await updateFollowupStatusAction(selectedLead.lead_id, followupId, status)
    if (res.success) {
      toast.success(`Follow-up ${status}`, `Follow-up updated to ${status}.`)
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Update Failed', res.error || 'Could not update follow-up.')
    }
    setIsWorkspaceLoading(false)
  }

  // Handlers for Demo Session
  const handleOpenDemoModal = (demo: any = null) => {
    if (demo) {
      setEditingDemo(demo)
      setDemoStudent(demo.student_id)
      setDemoSubject(demo.subject)
      setDemoDate(demo.demo_date)
      setDemoTime(demo.demo_time.slice(0, 5))
      setDemoTutor(demo.tutor_id || '')
      setDemoLink(demo.meeting_link || '')
      setDemoStatus(demo.demo_status)
      
      let res = '', modeVal: 'Online' | 'Offline' = 'Online', rem = ''
      if (demo.remarks) {
        try {
          const parsed = JSON.parse(demo.remarks)
          res = parsed.demo_result || ''
          modeVal = parsed.mode || 'Online'
          rem = parsed.remarks || ''
        } catch {
          rem = demo.remarks
        }
      }
      setDemoResult(res as any)
      setDemoMode(modeVal)
      setDemoRemarks(rem)
    } else {
      setEditingDemo(null)
      setDemoStudent(leadDetails?.students[0]?.student_id || '')
      setDemoSubject('')
      setDemoDate('')
      setDemoTime('')
      setDemoTutor('')
      setDemoLink('')
      setDemoStatus('scheduled')
      setDemoResult('')
      setDemoMode('Online')
      setDemoRemarks('')
    }
    setIsDemoModalOpen(true)
  }

  const handleSaveDemo = async () => {
    if (!selectedLead || !demoStudent || !demoSubject || !demoDate || !demoTime) {
      toast.error('Missing Fields', 'Please complete student, subject, date, and time.')
      return
    }
    setIsWorkspaceLoading(true)
    const res = await saveDemoAction(selectedLead.lead_id, {
      demo_id: editingDemo?.demo_id,
      student_id: demoStudent,
      subject: demoSubject,
      demo_date: demoDate,
      demo_time: demoTime,
      tutor_id: demoTutor || undefined,
      meeting_link: demoLink || undefined,
      demo_status: demoStatus,
      demo_result: demoResult || undefined,
      mode: demoMode,
      remarks: demoRemarks
    })
    if (res.success) {
      toast.success('Demo Session Saved', 'Trial class logged and updated.')
      setIsDemoModalOpen(false)
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Demo Update Failed', res.error || 'Could not schedule demo.')
    }
    setIsWorkspaceLoading(false)
  }

  // Handlers for Notes Log
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedLead || !noteTitle.trim() || !noteBody.trim()) return
    setIsWorkspaceLoading(true)
    const res = await addLeadNoteAction(selectedLead.lead_id, {
      title: noteTitle,
      body: noteBody,
      isPinned: false,
      isInternal: true
    })
    if (res.success) {
      toast.success('Note Logged', 'Manual counsellor note logged.')
      setNoteTitle('')
      setNoteBody('')
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Note Failed', res.error || 'Could not create note.')
    }
    setIsWorkspaceLoading(false)
  }

  const handleDeleteNote = async (noteId: string) => {
    if (!selectedLead) return
    setIsWorkspaceLoading(true)
    const res = await deleteLeadNoteAction(selectedLead.lead_id, noteId)
    if (res.success) {
      toast.success('Note Deleted', 'Log entry deleted.')
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Delete Failed', res.error || 'Could not remove log.')
    }
    setIsWorkspaceLoading(false)
  }

  const handleTogglePinNote = async (noteId: string) => {
    if (!selectedLead) return
    setIsWorkspaceLoading(true)
    const res = await togglePinNoteAction(selectedLead.lead_id, noteId)
    if (res.success) {
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    }
    setIsWorkspaceLoading(false)
  }

  const handleSaveCallLog = async () => {
    if (!selectedLead || !logCallRemarks.trim()) return
    setIsLogCallModalOpen(false)
    setIsWorkspaceLoading(true)
    const res = await logCommunicationAction(selectedLead.lead_id, logCallType, logCallRemarks)
    if (res.success) {
      toast.success('Contact Logged', `${logCallType} log note created in timeline.`)
      setLogCallRemarks('')
      await loadLeadWorkspaceDetails(selectedLead.lead_id, selectedLead.parent_id)
    } else {
      toast.error('Log Failed', res.error || 'Could not save contact log.')
    }
    setIsWorkspaceLoading(false)
  }

  // Filter listings client-side for navigation table
  const getFilteredLeads = () => {
    let list = workspaceData.leads

    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(l => 
        l.lead_no.toLowerCase().includes(q) ||
        (l.parent && l.parent.parent_name.toLowerCase().includes(q)) ||
        (l.parent && l.parent.phone_number.includes(q))
      )
    }

    // 2. Tab Modes
    if (filterMode === 'my') {
      // already filtered if sales counsellor, otherwise keep all
    } else if (filterMode === 'today') {
      const today = new Date().toISOString().split('T')[0]
      list = list.filter(l => l.next_followup_date?.startsWith(today))
    } else if (filterMode === 'lost') {
      list = list.filter(l => l.status === 'lost')
    } else if (filterMode === 'archived') {
      list = list.filter(l => l.status === 'archived')
    } else {
      // active leads by default
      list = list.filter(l => l.status === 'active')
    }

    // 3. Dropdown criteria
    if (filterSource !== 'all') {
      list = list.filter(l => l.lead_source === filterSource)
    }
    if (filterCounsellor !== 'all') {
      list = list.filter(l => l.assigned_sales_id === filterCounsellor)
    }
    if (filterStage !== 'all') {
      list = list.filter(l => l.lead_status === filterStage)
    }

    return list
  }

  const filteredLeadsForTable = getFilteredLeads()

  // Dynamic quick-action toggle handler
  const triggerQuickAction = (mode: 'all' | 'my' | 'today' | 'lost' | 'archived', stage: string = 'all') => {
    setFilterMode(mode)
    setFilterStage(stage)
    setActiveTab('directory')
  }

  // Render Reports statistics
  const getReportData = () => {
    const list = workspaceData.leads
    const result: any[] = []

    if (activeReport === 'Executive Revenue Summary' || activeReport === 'Sales Dashboard') {
      return {
        headers: ['Executive Metric', 'Value', 'Business Strategic Objective'],
        rows: [
          ['Total Leads in Portfolio', workspaceData.kpis.totalLeads, 'Target portfolio size and capacity'],
          ['Enrolled Admissions Count', workspaceData.kpis.closedWonCount, 'Total converted admissions'],
          ['Closed Lost Count', workspaceData.kpis.closedLostCount, 'Unqualified or dropped opportunities'],
          ['Collections Today', fmtCurrency(workspaceData.kpis.revenueGeneratedToday), 'Settled daily cash receipts'],
          ['Total Won Revenue', fmtCurrency(workspaceData.kpis.totalRevenue), 'Total contracted billing value'],
          ['Pipeline Conversion Rate', `${workspaceData.kpis.conversionRate}%`, 'Sales efficiency percentage'],
          ['Average Response Latency', `${workspaceData.kpis.avgResponseTimeMinutes} mins`, 'Lead response speed benchmark']
        ]
      }
    }

    if (activeReport === 'Lead Activity Report') {
      const sources: Record<string, number> = {}
      list.forEach(l => {
        sources[l.lead_source] = (sources[l.lead_source] || 0) + 1
      })
      return {
        headers: ['Lead Source', 'Opportunities Count', 'Percentage'],
        rows: Object.entries(sources).map(([src, count]) => [
          src,
          count,
          `${Math.round((count / (list.length || 1)) * 100)}%`
        ])
      }
    }

    if (activeReport === 'Demo Report') {
      const demoCounts = { scheduled: 0, completed: 0, cancelled: 0, no_show: 0 }
      workspaceData.leads.forEach(l => {
        // approximate counts from metrics
      })
      return {
        headers: ['Demo Metric', 'Count', 'Notes'],
        rows: [
          ['Demos Scheduled Today', workspaceData.kpis.demoBookedToday, 'Demos set for trial today'],
          ['Demos Completed Today', workspaceData.kpis.demoCompletedToday, 'Successfully evaluated trials today'],
          ['Total Demos Completed Overall', workspaceData.kpis.admissionsClosedToday, 'Demos converted directly to enrollment']
        ]
      }
    }

    if (activeReport === 'Follow-up Report') {
      return {
        headers: ['Follow-up Queue Status', 'Volume', 'Action Required'],
        rows: [
          ['Scheduled Today', workspaceData.kpis.todayFollowups, 'Must complete tasks before day checkout'],
          ['Missed / Overdue Follow-ups', workspaceData.kpis.overdueFollowups, 'Critical attention required - schedule recovery call']
        ]
      }
    }

    if (activeReport === 'Counsellor Performance Report') {
      // group counts by assigned counsellor
      const reps: Record<string, { total: number; won: number }> = {}
      list.forEach(l => {
        const rep = l.assigned_sales_id || 'Unassigned'
        if (!reps[rep]) reps[rep] = { total: 0, won: 0 }
        reps[rep].total++
        if (l.lead_status === LeadStatus.PAID || l.lead_status === LeadStatus.ACADEMIC_HANDOVER) {
          reps[rep].won++
        }
      })
      return {
        headers: ['Representative Reference ID', 'Leads Portfolio', 'Admissions Closed', 'Conversion Rate'],
        rows: Object.entries(reps).map(([rep, stats]) => [
          rep,
          stats.total,
          stats.won,
          `${Math.round((stats.won / (stats.total || 1)) * 100)}%`
        ])
      }
    }

    if (activeReport === 'Pipeline Conversion Report') {
      return {
        headers: ['Pipeline Stage Funnel', 'Opportunities Count', 'Prevalence Rate'],
        rows: workspaceData.pipelineSummary.map(ps => [
          ps.stage,
          ps.count,
          `${Math.round((ps.count / (list.length || 1)) * 100)}%`
        ])
      }
    }

    if (activeReport === 'Revenue Report') {
      const pmts = workspaceData.payments || []
      const rows = pmts.map(p => {
        const adm = (workspaceData.admissions || []).find(a => a.admission_id === p.admission_id)
        const lead = adm ? workspaceData.leads.find(l => l.lead_id === adm.lead_id) : null
        const guardian = lead?.parent?.parent_name || 'Guardian'
        return [
          p.payment_no || p.payment_id.slice(0, 8),
          guardian,
          p.payment_date || (p.created_at ? fmtDate(p.created_at) : '—'),
          p.payment_method || '—',
          `₹${fmtCurrency(p.amount_paid).replace('₹', '')}`,
          p.payment_status
        ]
      })
      return {
        headers: ['Payment ID', 'Guardian / Client', 'Payment Date', 'Method', 'Amount Paid', 'Status'],
        rows
      }
    }

    if (activeReport === 'Admission Report') {
      const adms = workspaceData.admissions || []
      const rows = adms.map(a => {
        const lead = workspaceData.leads.find(l => l.lead_id === a.lead_id)
        const guardian = lead?.parent?.parent_name || 'Guardian'
        return [
          a.admission_no || a.admission_id.slice(0, 8),
          guardian,
          a.student_name || 'Student',
          a.purchased_hours || 0,
          fmtCurrency(a.total_amount),
          a.admission_status || 'Active'
        ]
      })
      return {
        headers: ['Admission ID', 'Guardian / Client', 'Student Name', 'Purchased Hours', 'Contract Amount', 'Status'],
        rows
      }
    }

    if (activeReport === 'Assignment Report') {
      const rows = workspaceData.leads.map(l => {
        const assignedSales = employees.find(e => e.employee_id === l.assigned_sales_id)
        const repName = assignedSales ? `${assignedSales.first_name} ${assignedSales.last_name}` : 'Unassigned'
        return [
          l.lead_no,
          l.parent?.parent_name || 'Guardian',
          repName,
          l.lead_status,
          l.next_followup_date ? fmtDate(l.next_followup_date) : '—'
        ]
      })
      return {
        headers: ['Lead Ref No', 'Guardian Name', 'Assigned Representative', 'Current Pipeline Stage', 'Next Action Date'],
        rows
      }
    }

    if (activeReport === 'Lost Leads Report') {
      const lostLeads = workspaceData.leads.filter(l => 
        l.status === 'lost' || [LeadStatus.LOST, LeadStatus.JUNK, LeadStatus.NOT_INTERESTED].includes(l.lead_status as LeadStatus)
      )
      const rows = lostLeads.map(l => {
        const assignedSales = employees.find(e => e.employee_id === l.assigned_sales_id)
        const repName = assignedSales ? `${assignedSales.first_name} ${assignedSales.last_name}` : 'Unassigned'
        return [
          l.lead_no,
          l.parent?.parent_name || 'Guardian',
          l.lead_source,
          repName,
          l.lead_status,
          l.updated_at ? fmtDate(l.updated_at) : '—'
        ]
      })
      return {
        headers: ['Lead Ref No', 'Guardian Name', 'Lead Source', 'Assigned Representative', 'Loss Status', 'Loss Date'],
        rows
      }
    }

    if (activeReport === 'Conversion Report') {
      const sources: Record<string, { total: number; won: number }> = {}
      workspaceData.leads.forEach(l => {
        const src = l.lead_source || 'Direct'
        if (!sources[src]) sources[src] = { total: 0, won: 0 }
        sources[src].total++
        if (l.lead_status === LeadStatus.PAID || l.lead_status === LeadStatus.ACADEMIC_HANDOVER) {
          sources[src].won++
        }
      })
      const rows = Object.entries(sources).map(([src, stats]) => [
        src,
        stats.total,
        stats.won,
        stats.total > 0 ? `${Math.round((stats.won / stats.total) * 100)}%` : '0%'
      ])
      return {
        headers: ['Acquisition Channel', 'Total Leads Captured', 'Enrollments Converted', 'Conversion Rate'],
        rows
      }
    }

    return { headers: [], rows: [] }
  }

  const printReport = () => {
    if (typeof window !== 'undefined') window.print()
  }

  /**
   * fmtDate — deterministic, locale-independent date formatter.
   * Produces YYYY-MM-DD or YYYY-MM-DD HH:MM output that is identical on
   * server and client, eliminating React 19 hydration mismatches caused by
   * toLocaleString() / toLocaleDateString() which vary by locale/timezone.
   */
  function fmtDate(value: string | Date | null | undefined, includeTime = false): string {
    if (!value) return '—'
    const d = typeof value === 'string' ? new Date(value) : value
    if (isNaN(d.getTime())) return String(value)
    const pad = (n: number) => String(n).padStart(2, '0')
    const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    if (!includeTime) return dateStr
    return `${dateStr} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  /**
   * fmtCurrency — formats a number as a currency string without locale-specific separators.
   * Uses simple string formatting to avoid toLocaleString() hydration mismatches.
   */
  function fmtCurrency(value: number | string | null | undefined): string {
    const n = Number(value || 0)
    if (isNaN(n)) return '₹0'
    // Format with comma separators — deterministic implementation
    return '₹' + n.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }


  // =========================================================================
  // Lead Remarks Parser (client-side helper)
  // =========================================================================

  function parseLeadRemarks(remarks: string | null): { user_remarks: string | null; notes: any[]; attachments: any[]; followups: any[] } {
    if (!remarks) return { user_remarks: null, notes: [], attachments: [], followups: [] }
    const clean = remarks.trim()
    if (!clean.startsWith('{')) return { user_remarks: clean, notes: [], attachments: [], followups: [] }
    try {
      const parsed = JSON.parse(clean)
      return {
        user_remarks: parsed.user_remarks || null,
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        attachments: Array.isArray(parsed.attachments) ? parsed.attachments : [],
        followups: Array.isArray(parsed.followups) ? parsed.followups : []
      }
    } catch {
      return { user_remarks: clean, notes: [], attachments: [], followups: [] }
    }
  }

  // =========================================================================

  // If a lead is clicked for deep working, swap view into the Split Workspace Panel
    if (selectedLead) {
    const lead = selectedLead
    const now = dashboardNow
    const notesList = lead.remarks ? parseLeadRemarks(lead.remarks).notes : []
    const followupsList = lead.remarks ? parseLeadRemarks(lead.remarks).followups : []
    const isMarketing = !!userContext?.isMarketing
    const isExecManager = !!userContext?.isExecManager

    return (
      <div className="flex flex-col gap-6 text-white select-text pb-10 animate-fade-in">
        {/* Workspace Sticky Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-color/30 pb-4 bg-surface-3 sticky top-0 backdrop-blur-md z-40 p-2 rounded-lg">
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="text-text-muted hover:text-white" onClick={handleCloseLeadWorkspace}>
              <ArrowLeft size={16} className="mr-1.5" />
              Dashboard
            </Button>
            <div className="h-6 w-[1px] bg-surface-2" />
            <div>
              <h1 className="text-lg font-bold flex items-center gap-2">
                <span>Workspace: {leadDetails?.parent?.parent_name || 'Guardian Client'}</span>
                <span className="font-mono text-xs text-text-subtle font-normal">({lead.lead_no})</span>
              </h1>
              <p className="text-xs text-text-muted">Owner Counsellor Rep: {lead.assigned_sales_id || 'Unassigned rep'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 select-none">
            <Button variant="outline" size="sm" className="border-accent/20 text-accent hover:bg-accent/10" onClick={() => handleInitiateWhatsApp(leadDetails?.parent?.phone_number || '', lead.lead_id)}>
              WhatsApp Link
            </Button>
            <Button variant="outline" size="sm" className="border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10" onClick={() => handleInitiateCall(leadDetails?.parent?.phone_number || '', lead.lead_id)}>
              Call Parent
            </Button>
            {!isReadOnly && (
              <Button variant="primary" size="sm" className="bg-accent hover:bg-accent-hover text-white" onClick={() => handleOpenFollowupModal()}>
                Schedule Follow-up
              </Button>
            )}
          </div>
        </div>

        {isWorkspaceLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
            <span className="text-sm text-text-muted">Loading client workspace dossier...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Lead Workspace Metadata Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-surface-2 border border-border-color/30 p-4 rounded-xl">
              {/* Card 1: Priority */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Opportunity Priority</span>
                <div className="flex items-center gap-2">
                  <Badge variant={getLeadPriorityVariant(lead.priority || 'low')} className="font-bold py-0.5 px-2">
                    {(lead.priority || 'NONE').toUpperCase()}
                  </Badge>
                  {!isReadOnly && (
                    <select
                      value={(lead.priority || '').toLowerCase()}
                      onChange={async (e) => {
                        const val = e.target.value || null
                        const res = await updateLeadPriorityAction(lead.lead_id, val)
                        if (res.success) {
                          toast.success('Priority Updated', `Priority updated to ${val || 'None'}`)
                          setSelectedLead(prev => prev ? { ...prev, priority: val as any } : null)
                        } else {
                          toast.error('Update Failed', res.error || 'Failed to update priority')
                        }
                      }}
                      className="bg-surface-2 border border-border-color/30 text-[10px] text-text rounded px-1.5 py-0.5 focus:outline-none"
                    >
                      <option value="">None</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Card 2: Last Communication */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Last Communication</span>
                <span className="text-xs font-bold text-text">
                  {lead.last_contact_date ? fmtDate(lead.last_contact_date, true) : 'No contact logged yet'}
                </span>
              </div>

              {/* Card 3: Next Action */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Next Action</span>
                <span className="text-xs font-bold text-amber-400">
                  {lead.next_followup_date ? fmtDate(lead.next_followup_date, true) : 'No follow-up set'}
                </span>
              </div>

              {/* Card 4: Communication Summary */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Communication Summary</span>
                <span className="text-xs font-bold text-accent">
                  {notesList.filter((n: any) => n.title.includes('Contact Log') || n.title.includes('Call') || n.title.includes('WhatsApp')).length} interactions logged
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Parent & Students Info */}
            <div className="flex flex-col gap-6 lg:col-span-1">
              
              {/* Guardian Info Card */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted border-b border-border-color/30 pb-2">
                    Guardian Dossier
                  </h3>
                  
                  <div className="flex flex-col gap-3.5">
                    <Input
                      label="Guardian Name"
                      value={parentName}
                      onChange={e => setParentName(e.target.value)}
                      disabled={isReadOnly}
                      className="bg-surface-2 border-border-color/30 text-text"
                    />
                    
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Primary Phone"
                        value={parentPhone}
                        onChange={e => setParentPhone(e.target.value)}
                        disabled={isReadOnly}
                        className="bg-surface-2 border-border-color/30 text-text"
                      />
                      <Input
                        label="Alternative Phone"
                        value={parentAltPhone}
                        onChange={e => setParentAltPhone(e.target.value)}
                        disabled={isReadOnly}
                        className="bg-surface-2 border-border-color/30 text-text"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="WhatsApp Number"
                        value={parentWhatsApp}
                        onChange={e => setParentWhatsApp(e.target.value)}
                        disabled={isReadOnly}
                        className="bg-surface-2 border-border-color/30 text-text"
                      />
                      <Input
                        label="Email Address"
                        value={parentEmail}
                        onChange={e => setParentEmail(e.target.value)}
                        disabled={isReadOnly}
                        className="bg-surface-2 border-border-color/30 text-text"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Country"
                        value={parentCountry}
                        onChange={e => setParentCountry(e.target.value)}
                        disabled={isReadOnly}
                        className="bg-surface-2 border-border-color/30 text-text"
                      />
                      <Input
                        label="Preferred Timezone"
                        value={parentTimezone}
                        onChange={e => setParentTimezone(e.target.value)}
                        disabled={isReadOnly}
                        className="bg-surface-2 border-border-color/30 text-text"
                      />
                    </div>

                    <Input
                      label="Preferred Contact Slot Time"
                      value={parentContactTime}
                      onChange={e => setParentContactTime(e.target.value)}
                      placeholder="e.g. 5:00 PM - 7:00 PM IST"
                      disabled={isReadOnly}
                      className="bg-surface-2 border-border-color/30 text-text"
                    />

                    <div className="flex gap-2 text-xs border-t border-border-color/30 pt-3">
                      <div>
                        <span className="text-text-subtle font-medium">Acquisition Channel:</span>
                        <Badge variant="neutral" className="ml-1.5">{lead.lead_source}</Badge>
                      </div>
                      <div className="ml-auto">
                        <span className="text-text-subtle font-medium">Campaign:</span>
                        <span className="text-text ml-1.5">{lead.marketing_campaign || '—'}</span>
                      </div>
                    </div>

                    <Button variant="outline" size="sm" className="w-full mt-2 border-border-color text-text hover:bg-surface-2 hover:text-white" onClick={handleSaveParentInfo} disabled={isReadOnly}>
                      Update Guardian Dossier
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Students Grid Card */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-border-color/30 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Students Registry ({leadDetails?.students.length || 0})
                    </h3>
                    <Button variant="ghost" size="sm" className="text-accent hover:text-white p-0 h-auto" onClick={() => handleOpenStudentModal()} disabled={isReadOnly}>
                      <Plus size={14} className="mr-1" /> Add Student
                    </Button>
                  </div>

                  {leadDetails?.students.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic">
                      No student profiles registered under parent. Student details are optional.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {leadDetails.students.map((st: any) => {
                        let parsedRemarks = { subjects_required: '', preferred_timing: '', learning_problems: '', parent_concerns: '' }
                        if (st.remarks) {
                          try {
                            parsedRemarks = JSON.parse(st.remarks)
                          } catch {}
                        }
                        const gradeName = grades.find(g => g.grade_id === st.grade_id)?.grade_name || '—'
                        const syllabusName = syllabus.find(s => s.syllabus_id === st.syllabus_id)?.syllabus_name || '—'

                        return (
                          <div key={st.student_id} className="p-3 bg-surface-3 border border-border-color/30 rounded-lg flex flex-col gap-2 relative">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-sm text-text">{st.student_name}</span>
                              <div className="flex items-center gap-1.5">
                                <button className={`text-text-muted hover:text-text ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleOpenStudentModal(st)}>
                                  <Edit size={12} />
                                </button>
                                <button className={`text-text-muted hover:text-rose-400 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleDeleteStudent(st.student_id)}>
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[10px] text-text-muted border-t border-slate-900 pt-2">
                              <div>
                                <span className="text-text-subtle block">Grade / Level</span>
                                <span className="font-semibold">{gradeName}</span>
                              </div>
                              <div>
                                <span className="text-text-subtle block">Curriculum</span>
                                <span className="font-semibold">{syllabusName}</span>
                              </div>
                              <div className="col-span-2">
                                <span className="text-text-subtle block">Required Subjects</span>
                                <span className="text-text font-medium">{parsedRemarks.subjects_required || '—'}</span>
                              </div>
                              {parsedRemarks.preferred_timing && (
                                <div className="col-span-2">
                                  <span className="text-text-subtle block">Preferred Timing</span>
                                  <span className="text-text">{parsedRemarks.preferred_timing}</span>
                                </div>
                              )}
                              {parsedRemarks.learning_problems && (
                                <div className="col-span-2">
                                  <span className="text-text-subtle block">Learning Bottlenecks</span>
                                  <p className="text-text-muted m-0 leading-normal">{parsedRemarks.learning_problems}</p>
                                </div>
                              )}
                              {parsedRemarks.parent_concerns && (
                                <div className="col-span-2">
                                  <span className="text-text-subtle block">Guardian Critical Concerns</span>
                                  <p className="text-text-muted m-0 leading-normal">{parsedRemarks.parent_concerns}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>

            {/* Column 2: Stepper, Follow-up, Demo scheduler */}
            <div className="flex flex-col gap-6 lg:col-span-1">
              
              {/* Stepper Pipeline Stage */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted border-b border-border-color/30 pb-2">
                    Sales Pipeline Stage
                  </h3>

                  <div className="flex flex-col gap-1.5 max-h-[300px] overflow-y-auto pr-1">
                    {[
                      LeadStatus.NEW,
                      LeadStatus.FIRST_CONTACT,
                      LeadStatus.CONNECTED,
                      LeadStatus.QUALIFIED,
                      LeadStatus.DEMO_SCHEDULED,
                      LeadStatus.DEMO_COMPLETED,
                      LeadStatus.INTERESTED,
                      LeadStatus.NEGOTIATION,
                      LeadStatus.PAID,
                      LeadStatus.ACADEMIC_HANDOVER,
                      LeadStatus.NURTURE,
                      LeadStatus.NOT_INTERESTED,
                      LeadStatus.LOST,
                      LeadStatus.JUNK
                    ].map((stage, idx) => {
                      const isCurrent = lead.lead_status === stage
                      return (
                        <button
                          key={stage}
                          disabled={isReadOnly}
                          className={`flex items-center justify-between p-2.5 rounded-lg text-xs font-semibold transition-all border text-left ${
                            isCurrent
                              ? 'bg-accent/25 border-accent text-text-muted'
                              : 'bg-surface-2/40 border-border-color/30 text-text-muted hover:bg-surface hover:text-text'
                          } ${isReadOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
                          onClick={() => !isReadOnly && handleTransitionPipeline(stage)}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-text-subtle">{String(idx + 1).padStart(2, '0')}</span>
                            <span>{stage}</span>
                          </div>
                          {isCurrent && <CheckCircle2 className="h-4 w-4 text-accent" />}
                        </button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Follow-ups Registry */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-border-color/30 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Follow-up Schedules
                    </h3>
                    <Button variant="ghost" size="sm" className="text-accent hover:text-white p-0 h-auto" onClick={() => handleOpenFollowupModal()} disabled={isReadOnly}>
                      <Plus size={14} className="mr-1" /> Schedule
                    </Button>
                  </div>

                  {followupsList.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic">
                      No follow-up action logs registered.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                      {followupsList.map((f: any) => {
                        const isScheduled = f.status === 'Scheduled'
                        const isOverdue = isScheduled && new Date(`${f.followup_date}T${f.followup_time}`) < now
                        
                        return (
                          <div key={f.id} className="p-2.5 bg-surface-3 border border-border-color/30 rounded-lg flex flex-col gap-1.5 relative">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs text-text">
                                  {f.followup_date} • {f.followup_time}
                                </span>
                                {isOverdue && <Badge variant="danger" className="text-[8px] py-0 px-1 font-bold shadow-sm">OVERDUE</Badge>}
                              </div>
                              <Badge variant={f.status === 'Completed' ? 'success' : (f.status === 'Cancelled' ? 'neutral' : 'warning')} className="text-[8px] py-0 px-1 font-bold">
                                {f.status}
                              </Badge>
                            </div>

                            <p className="text-[11px] text-text-muted m-0 leading-normal">{f.remarks}</p>

                            <div className="flex items-center justify-between text-[9px] text-text-subtle border-t border-slate-900 pt-1.5">
                              <span>Priority: {f.priority} • Remind: {f.reminder}</span>
                              {isScheduled && (
                                <div className="flex gap-1.5 select-none">
                                  <button className={`text-text-muted hover:text-accent ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleOpenFollowupModal(f)}>
                                    Edit
                                  </button>
                                  <button className={`text-emerald-400 hover:text-emerald-300 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleUpdateFollowupStatus(f.id, 'Completed')}>
                                    Complete
                                  </button>
                                  <button className={`text-rose-400 hover:text-rose-300 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleUpdateFollowupStatus(f.id, 'Cancelled')}>
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Demos Registry */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-border-color/30 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Trial Demos
                    </h3>
                    <Button variant="ghost" size="sm" className="text-accent hover:text-white p-0 h-auto" onClick={() => handleOpenDemoModal()} disabled={isReadOnly || leadDetails?.students.length === 0}>
                      <Plus size={14} className="mr-1" /> Schedule Demo
                    </Button>
                  </div>

                  {leadDetails?.students.length === 0 && (
                    <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-md text-[10px] leading-normal flex items-start gap-2">
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                      <span>You must add at least one student profile under guardian details before scheduling a trial demo class.</span>
                    </div>
                  )}

                  {leadDetails?.demos.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic">
                      No trial demos scheduled yet.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1">
                      {leadDetails.demos.map((d: any) => {
                        let parsedRemarks = { demo_result: '', mode: 'Online', remarks: '' }
                        if (d.remarks) {
                          try {
                            parsedRemarks = JSON.parse(d.remarks)
                          } catch {
                            parsedRemarks.remarks = d.remarks
                          }
                        }
                        const studentName = leadDetails.students.find((s: any) => s.student_id === d.student_id)?.student_name || 'Student'
                        const tutorName = leadDetails.empNameMap[d.tutor_id] || 'Tutor Unassigned'

                        return (
                          <div key={d.demo_id} className="p-2.5 bg-surface-3 border border-border-color/30 rounded-lg flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-text">
                                {d.subject} Demo • {studentName}
                              </span>
                              <Badge variant={d.demo_status === 'completed' ? 'success' : (d.demo_status === 'cancelled' ? 'danger' : 'info')} className="text-[8px] py-0 px-1 font-bold">
                                {d.demo_status}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-1 text-[10px] text-text-muted">
                              <div>Date: <span className="font-semibold text-text">{d.demo_date} • {d.demo_time.slice(0, 5)}</span></div>
                              <div>Mode: <span className="font-semibold text-text">{parsedRemarks.mode}</span></div>
                              <div className="col-span-2">Tutor: <span className="font-semibold text-text">{tutorName}</span></div>
                              {d.meeting_link && (
                                <div className="col-span-2">
                                  <a href={d.meeting_link} target="_blank" rel="noreferrer" className="text-accent hover:underline flex items-center gap-1 font-medium select-none">
                                    <ExternalLink size={10} /> Join meeting link
                                  </a>
                                </div>
                              )}
                              {parsedRemarks.demo_result && (
                                <div className="col-span-2 border-t border-slate-900 pt-1 mt-1">
                                  Outcome Result: <span className="font-bold text-accent">{parsedRemarks.demo_result}</span>
                                </div>
                              )}
                              {parsedRemarks.remarks && (
                                <div className="col-span-2 text-text-subtle italic mt-0.5">"{parsedRemarks.remarks}"</div>
                              )}
                            </div>

                            <div className="flex justify-end text-[9px] border-t border-slate-900 pt-1 select-none">
                              <button className={`text-accent hover:text-accent ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleOpenDemoModal(d)}>
                                Edit Demo / Result
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>

            {/* Column 3: Communication notes & timeline */}
            <div className="flex flex-col gap-6 lg:col-span-1">
              
              {/* Notes log */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted border-b border-border-color/30 pb-2">
                    Counsellor Call Logs & Notes
                  </h3>

                  {!isReadOnly && (
                    <form onSubmit={handleAddNote} className="flex flex-col gap-2">
                      <Input
                        placeholder="Note Title..."
                        value={noteTitle}
                        onChange={e => setNoteTitle(e.target.value)}
                        required
                        className="bg-surface-2 border-border-color/30 text-xs h-8"
                      />
                      <Textarea
                        placeholder="Log details, call summaries, next steps..."
                        value={noteBody}
                        onChange={e => setNoteBody(e.target.value)}
                        required
                        className="bg-surface-2 border-border-color/30 text-xs min-h-16"
                      />
                      <Button variant="primary" size="sm" type="submit" className="bg-accent hover:bg-accent-hover text-white ml-auto">
                        Save Note
                      </Button>
                    </form>
                  )}

                  {notesList.length === 0 ? (
                    <div className="text-center py-4 text-text-subtle text-xs italic border-t border-border-color/30 mt-2">
                      No counsellor notes logged.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1 border-t border-border-color/30 pt-3">
                      {[...notesList]
                        .sort((a, b) => {
                          const aPinned = a.is_pinned || a.isPinned || false
                          const bPinned = b.is_pinned || b.isPinned || false
                          if (aPinned && !bPinned) return -1
                          if (!aPinned && bPinned) return 1
                          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                        })
                        .map((n: any) => {
                          const isPinned = n.is_pinned || n.isPinned || false
                          return (
                            <div key={n.id} className={`p-2.5 border rounded-lg flex flex-col gap-1.5 relative ${
                              isPinned ? 'bg-accent/10 border-accent/30' : 'bg-surface-3 border-border-color/30'
                            }`}>
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-text flex items-center gap-1">
                                  {isPinned && <Pin size={10} className="text-accent rotate-45 shrink-0" />}
                                  {n.title}
                                </span>
                                <div className="flex items-center gap-2 select-none">
                                  <button className={`text-text-subtle hover:text-accent ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleTogglePinNote(n.id)}>
                                    <Pin size={10} className={isPinned ? 'text-accent rotate-45' : ''} />
                                  </button>
                                  <button className={`text-text-subtle hover:text-rose-400 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isReadOnly} onClick={() => handleDeleteNote(n.id)}>
                                    <Trash2 size={10} />
                                  </button>
                                </div>
                              </div>
                              <p className="text-[11px] text-text-muted m-0 leading-normal whitespace-pre-wrap">{n.body}</p>
                              <span className="text-[8px] text-text-subtle mt-1">{fmtDate(n.created_at, true)} • {n.created_by}</span>
                            </div>
                          )
                        })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Timeline Journey Feed */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted border-b border-border-color/30 pb-2">
                    Opportunity Timeline Journey
                  </h3>

                  {leadDetails?.history.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic">
                      No milestones recorded.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 relative pl-4 border-l border-border-color/30 ml-1.5 pt-1 select-none max-h-[300px] overflow-y-auto">
                      {leadDetails.history.map((h: any) => (
                        <div key={h.history_id} className="relative text-xs">
                          <span className="absolute -left-5 top-0.5 h-2.5 w-2.5 rounded-full bg-surface border border-border-color flex items-center justify-center ring-4 ring-slate-950">
                            <Activity className="text-text-subtle" size={8} />
                          </span>
                          <div className="flex flex-col">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-text">{h.action}</span>
                              <span className="text-[9px] text-text-subtle">{fmtDate(h.timestamp)}</span>
                            </div>
                            {h.remarks && <p className="text-[10px] text-text-muted m-0 mt-0.5 leading-normal">{h.remarks}</p>}
                            <span className="text-[8px] text-text-subtle mt-0.5">By: {leadDetails.empNameMap[h.performed_by] || 'System'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Assignment History */}
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
                <CardContent className="p-5 flex flex-col gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted border-b border-border-color/30 pb-2">
                    Assignees History
                  </h3>

                  {/* Reassign owner selector for Sales Head */}
                  {userContext?.isSalesHead && (
                    <div className="flex flex-col gap-2 p-3 bg-accent/10 border border-accent/25 rounded-lg mb-3">
                      <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Reassign Lead Owner</span>
                      <div className="flex gap-2">
                        <select
                          value={lead.assigned_sales_id || ''}
                          onChange={async (e) => {
                            const newOwner = e.target.value
                            if (!newOwner) return
                            const reason = prompt('Please enter a reason for reassignment:') || undefined
                            setIsWorkspaceLoading(true)
                            const res = await reassignLeadAction(lead.lead_id, newOwner, reason)
                            if (res.success) {
                              toast.success('Lead Reassigned', 'Lead owner successfully reassigned.')
                              setSelectedLead(prev => prev ? { ...prev, assigned_sales_id: newOwner } : null)
                              await loadLeadWorkspaceDetails(lead.lead_id, lead.parent_id)
                            } else {
                              toast.error('Reassignment Failed', res.error || 'Failed to reassign owner.')
                            }
                            setIsWorkspaceLoading(false)
                          }}
                          className="bg-surface-2 border border-border-color/30 text-xs rounded px-2 py-1 text-text focus:outline-none w-full"
                        >
                          <option value="">— Select Representative —</option>
                          {userContext?.isSalesHead
                            ? (workspaceData.counsellors || [])
                                .filter((c: any) => c.status === 'Active')
                                .map((c: any) => (
                                  <option key={c.employee_id} value={c.employee_id}>
                                    {c.first_name} {c.last_name} ({c.employee_no})
                                  </option>
                                ))
                            : employees.map(emp => (
                                <option key={emp.employee_id} value={emp.employee_id}>
                                  {emp.first_name} {emp.last_name} ({emp.employee_no})
                                </option>
                              ))
                          }
                        </select>
                      </div>
                    </div>
                  )}

                  {leadDetails?.assignments.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic">
                      No assignment transfers logged.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 max-h-[200px] overflow-y-auto pr-1">
                      {leadDetails.assignments.map((asg: any) => {
                        const assignee = leadDetails.empNameMap[asg.assigned_to] || 'Unresolved staff'
                        const assigner = leadDetails.empNameMap[asg.assigned_by] || 'System Engine'
                        return (
                          <div key={asg.assignment_id} className="p-2 bg-surface-3 border border-border-color/30 rounded text-[11px] leading-normal flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-text">{assignee}</span>
                              <Badge variant={asg.status === 'Completed' ? 'neutral' : 'info'} className="text-[8px] scale-90">
                                {asg.status}
                              </Badge>
                            </div>
                            <div className="text-[9px] text-text-subtle">
                              <span>By: {assigner} • {fmtDate(asg.assigned_at)}</span>
                            </div>
                            {asg.reason && <p className="text-[10px] text-text-muted italic m-0">"{asg.reason}"</p>}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>

          </div>
        </div>
      )}

        {/* MODAL: Add/Edit Student */}
        <Modal
          isOpen={isStudentModalOpen}
          onClose={() => setIsStudentModalOpen(false)}
          title={editingStudent ? 'Update Student Details' : 'Add Student Profile'}
          description="Insert specific academic requirements, timing slot constraints, or grade selectors."
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsStudentModalOpen(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveStudent} className="bg-accent hover:bg-accent-hover text-white">Save Student</Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 text-xs select-text">
            <Input
              label="Student Full Name"
              value={studentName}
              onChange={e => setStudentName(e.target.value)}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Student Grade"
                value={studentGrade}
                onChange={e => setStudentGrade(e.target.value)}
              >
                <option value="">— Select Grade —</option>
                {grades.map(g => (
                  <option key={g.grade_id} value={g.grade_id}>{g.grade_name}</option>
                ))}
              </Select>
              <Select
                label="School Curriculum"
                value={studentCurriculum}
                onChange={e => setStudentCurriculum(e.target.value)}
              >
                <option value="">— Select Curriculum —</option>
                {syllabus.map(s => (
                  <option key={s.syllabus_id} value={s.syllabus_id}>{s.syllabus_name}</option>
                ))}
              </Select>
            </div>
            <Input
              label="Subjects Required (comma separated)"
              value={studentSubjects}
              onChange={e => setStudentSubjects(e.target.value)}
              placeholder="e.g. Mathematics, Chemistry"
            />
            <Input
              label="Preferred timing slots description"
              value={studentTiming}
              onChange={e => setStudentTiming(e.target.value)}
              placeholder="e.g. Weekdays after 6:00 PM GST"
            />
            <Textarea
              label="Learning Problems / Diagnosis"
              value={studentProblems}
              onChange={e => setStudentProblems(e.target.value)}
              placeholder="Provide details regarding dyslexia, speed reading limits, basic logic doubts..."
              rows={2}
            />
            <Textarea
              label="Parent / Guardian Primary Concerns"
              value={studentConcerns}
              onChange={e => setStudentConcerns(e.target.value)}
              placeholder="e.g. Needs tutor who speaks Arabic, lacks exam speed confidence..."
              rows={2}
            />
          </div>
        </Modal>

        {/* MODAL: Create/Edit Followup */}
        <Modal
          isOpen={isFollowupModalOpen}
          onClose={() => setIsFollowupModalOpen(false)}
          title={editingFollowup ? 'Update Scheduled Follow-up' : 'Schedule Future Follow-up'}
          description="Configure slot timing, alert notification trigger level, or remarks."
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsFollowupModalOpen(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveFollowup} className="bg-accent hover:bg-accent-hover text-white">Save Follow-up</Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 text-xs select-text">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Follow-up Date"
                type="date"
                value={followupDate}
                onChange={e => setFollowupDate(e.target.value)}
                required
              />
              <Input
                label="Follow-up Time"
                type="time"
                value={followupTime}
                onChange={e => setFollowupTime(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Reminder alert"
                value={followupReminder}
                onChange={e => setFollowupReminder(e.target.value)}
              >
                <option value="15m">15 Minutes Before</option>
                <option value="30m">30 Minutes Before</option>
                <option value="1h">1 Hour Before</option>
                <option value="1d">1 Day Before</option>
                <option value="none">No Reminder</option>
              </Select>
              <Select
                label="Priority level"
                value={followupPriority}
                onChange={e => setFollowupPriority(e.target.value as any)}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </Select>
            </div>
            <Textarea
              label="Action Steps / Agenda Remarks"
              value={followupRemarks}
              onChange={e => setFollowupRemarks(e.target.value)}
              placeholder="e.g. Call father to request syllabus file upload confirmation..."
              rows={2}
              required
            />
          </div>
        </Modal>

        {/* MODAL: Schedule Demo */}
        <Modal
          isOpen={isDemoModalOpen}
          onClose={() => setIsDemoModalOpen(false)}
          title={editingDemo ? 'Update Trial Demo session' : 'Schedule Tutor Trial Demo'}
          description="Log demo coordinator inputs, assign teachers, or configure online meet links."
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsDemoModalOpen(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveDemo} className="bg-accent hover:bg-accent-hover text-white">Save Demo</Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 text-xs select-text">
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Select Student"
                value={demoStudent}
                onChange={e => setDemoStudent(e.target.value)}
                required
              >
                <option value="">— Select Student —</option>
                {leadDetails?.students.map((s: any) => (
                  <option key={s.student_id} value={s.student_id}>{s.student_name}</option>
                ))}
              </Select>
              <Input
                label="Trial Class Subject"
                value={demoSubject}
                onChange={e => setDemoSubject(e.target.value)}
                placeholder="e.g. Grade 10 Algebra"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Demo Date"
                type="date"
                value={demoDate}
                onChange={e => setDemoDate(e.target.value)}
                required
              />
              <Input
                label="Demo Time"
                type="time"
                value={demoTime}
                onChange={e => setDemoTime(e.target.value)}
                required
              />
            </div>

            {editingDemo && (
              <div className="grid grid-cols-2 gap-4 border-t border-border-color/30 pt-3">
                <Select
                  label="Demo Session Status"
                  value={demoStatus}
                  onChange={e => setDemoStatus(e.target.value as any)}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="rescheduled">Rescheduled</option>
                  <option value="no_show">No Show</option>
                </Select>
                <Select
                  label="Tutor Outcome Evaluation / Result"
                  value={demoResult}
                  onChange={e => setDemoResult(e.target.value as any)}
                >
                  <option value="">— Pending Evaluation —</option>
                  <option value="Interested">Interested / Ready to pay</option>
                  <option value="Need Time">Need Time / Thinking</option>
                  <option value="Not Interested">Not Interested / Closed</option>
                </Select>
              </div>
            )}

          </div>
        </Modal>

        {/* MODAL: Log Call Call log */}
        <Modal
          isOpen={isLogCallModalOpen}
          onClose={() => setIsLogCallModalOpen(false)}
          title={`Log manual ${logCallType} outcome`}
          description={`Logged to parent ${leadDetails?.parent?.parent_name}`}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsLogCallModalOpen(false)}>Close</Button>
              <Button variant="primary" size="sm" onClick={handleSaveCallLog} className="bg-accent hover:bg-accent-hover text-white">Save Log Entry</Button>
            </div>
          }
        >
          <div className="flex flex-col gap-3 text-xs select-text">
            <Textarea
              label="Briefly summarize parent feedback"
              value={logCallRemarks}
              onChange={e => setLogCallRemarks(e.target.value)}
              required
              rows={3}
            />
          </div>
        </Modal>

      </div>
    )
  }

  // Dashboard & Navigation default view
  const dashboardQueueTitle = activeDashboardQueue.title
  const dashboardQueueList = activeDashboardQueue.list

  return (
    <div className="flex flex-col gap-6 text-white pb-10 animate-fade-in">
      
      {/* Page Header Area */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-2xl font-black text-text tracking-tight flex items-center gap-2">
            <span>
              {isCounsellor 
                ? 'My Workspace' 
                : 'Sales Workspace'
              }
            </span>
            {isLoading && <Loader2 className="h-5 w-5 animate-spin text-text-muted" />}
          </h1>
          <p className="text-sm text-text-muted">
            {isCounsellor 
              ? 'Personal operational workspace for assigned leads, follow-ups, trial demos, and admissions.'
              : 'Primary sales workspace for pipeline performance, follow-ups, trial demos, reports, and routing settings.'
            }
          </p>
        </div>
        
        {/* Navigation Tabs select-none */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsReferralModalOpen(true)}
            className={`flex items-center gap-1.5 font-bold ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isReadOnly}
          >
            <Plus size={14} />
            <span>Register Referral Lead</span>
          </Button>

          <div className="flex bg-surface/80 border border-border-color/30 p-1 rounded-xl gap-1 shrink-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-1.5 px-3 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-accent text-white shadow'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Dashboard
            </button>

            {isCounsellor ? (
              <>
                <button
                  onClick={() => triggerQuickAction('today')}
                  className="py-1.5 px-3 text-xs font-bold rounded-lg transition-all text-text-muted hover:text-text"
                >
                  My Follow-ups
                </button>
                <button
                  onClick={() => triggerQuickAction('all', LeadStatus.DEMO_SCHEDULED)}
                  className="py-1.5 px-3 text-xs font-bold rounded-lg transition-all text-text-muted hover:text-text"
                >
                  My Demo Sessions
                </button>
                <button
                  onClick={() => triggerQuickAction('all', LeadStatus.PAID)}
                  className="py-1.5 px-3 text-xs font-bold rounded-lg transition-all text-text-muted hover:text-text"
                >
                  My Admissions
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => triggerQuickAction('today')}
                  className="py-1.5 px-3 text-xs font-bold rounded-lg transition-all text-text-muted hover:text-text"
                >
                  Follow-ups
                </button>
                <button
                  onClick={() => triggerQuickAction('all', LeadStatus.DEMO_SCHEDULED)}
                  className="py-1.5 px-3 text-xs font-bold rounded-lg transition-all text-text-muted hover:text-text"
                >
                  Demo Coordination
                </button>
                <button
                  onClick={() => triggerQuickAction('all', LeadStatus.PAID)}
                  className="py-1.5 px-3 text-xs font-bold rounded-lg transition-all text-text-muted hover:text-text"
                >
                  Admission Handover
                </button>
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`py-1.5 px-3 text-xs font-bold rounded-lg transition-all ${
                    activeTab === 'reports'
                      ? 'bg-accent text-white shadow'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  Reports
                </button>
                <button
                  onClick={() => setActiveTab('roundrobin' as any)}
                  className={`py-1.5 px-3 text-xs font-bold rounded-lg transition-all ${
                    (activeTab as string) === 'roundrobin'
                      ? 'bg-accent text-white shadow'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  Round Robin
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* RENDER TAB: Dashboard View */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6 animate-fade-in">
            
            {/* SECTION 2: Today's KPI Cards Ribbon */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-3">
              {[
                { label: "Today's New", value: workspaceData.kpis.todayNewLeads, icon: <Plus size={16} className="text-accent" /> },
                { label: "Today's Follow-up", value: workspaceData.kpis.todayFollowups, icon: <Clock size={16} className="text-amber-400" /> },
                { label: "Overdue Follow-up", value: workspaceData.kpis.overdueFollowups, icon: <AlertTriangle size={16} className="text-rose-500" /> },
                { label: "Demo Booked", value: workspaceData.kpis.demoBookedToday, icon: <Calendar size={16} className="text-blue-400" /> },
                { label: "Demo Completed", value: workspaceData.kpis.demoCompletedToday, icon: <CheckCircle2 size={16} className="text-emerald-400" /> },
                { label: "Admissions Won", value: workspaceData.kpis.admissionsClosedToday, icon: <UserCheck size={16} className="text-violet-400" /> },
                { label: "Revenue Collection", value: fmtCurrency(workspaceData.kpis.revenueGeneratedToday), icon: <DollarSign size={16} className="text-emerald-400" /> },
                { label: "Conversion %", value: `${workspaceData.kpis.conversionRate}%`, icon: <TrendingUp size={16} className="text-accent" /> },
                { label: "Mean Latency", value: `${workspaceData.kpis.avgResponseTimeMinutes}m`, icon: <Activity size={16} className="text-text-muted" /> }
              ].map((kpi, idx) => (
                <Card key={idx} className="border-border-color/30/80 bg-surface/40 backdrop-blur-sm shadow-xs select-none">
                  <CardContent className="p-3.5 flex flex-col justify-between h-full gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">{kpi.label}</span>
                      {kpi.icon}
                    </div>
                    <h4 className="text-lg font-black text-text mt-1 truncate">{kpi.value}</h4>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* SECTION 1 & 3: Priority Queue and Pipeline summary split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Today's Priority Queue */}
              <div className="lg:col-span-2 flex flex-col gap-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border-color/30 pb-3 select-none">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                    <Clock size={14} className="text-accent" /> {dashboardQueueTitle} ({dashboardQueueList.length})
                  </h3>
                  
                  <div className="flex flex-wrap gap-1 bg-surface-2 p-1 rounded-lg border border-border-color/30">
                    {[
                      { mode: 'priority', label: 'Priority' },
                      { mode: 'todayFollowups', label: 'Today' },
                      { mode: 'overdueFollowups', label: 'Overdue' },
                      { mode: 'todayDemos', label: 'Demos' },
                      { mode: 'activeOpportunities', label: 'Active' },
                      { mode: 'myAssigned', label: 'My Assigned' }
                    ].map((btn) => (
                      <button
                        key={btn.mode}
                        onClick={() => setDashboardFilterMode(btn.mode as any)}
                        className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${
                          dashboardFilterMode === btn.mode
                            ? 'bg-accent text-white'
                            : 'text-text-muted hover:text-text'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {dashboardQueueList.length === 0 ? (
                  <div className="text-center py-20 bg-surface/20 border border-dashed border-border-color/30 rounded-xl text-text-subtle text-xs italic select-none">
                    No leads found matching this queue criteria.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 max-h-[500px] overflow-y-auto pr-1">
                    {dashboardQueueList.map(lead => {
                      const isOverdue = lead.next_followup_date && new Date(lead.next_followup_date) < dashboardNow
                      const dateFormatted = lead.next_followup_date ? fmtDate(lead.next_followup_date, true) : '—'
                      
                      return (
                        <div
                          key={lead.lead_id}
                          className={`p-3 bg-surface/30 hover:bg-surface/50 border rounded-xl flex items-center justify-between gap-4 transition-colors cursor-pointer select-text ${
                            isOverdue ? 'border-error/60 bg-error/5' : 'border-border-color/30'
                          }`}
                          onClick={() => handleOpenLeadWorkspace(lead)}
                        >
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-xs text-text">{lead.parent?.parent_name || 'Guardian'}</span>
                              <span className="text-[9px] text-text-subtle font-mono">({lead.lead_no})</span>
                              <Badge variant={getLeadStatusVariant(lead.lead_status)} className="text-[8px] py-0 px-1 font-bold">
                                {lead.lead_status}
                              </Badge>
                              {isOverdue && (
                                <Badge variant="danger" className="text-[8px] py-0 px-1 font-bold shadow-sm">
                                  OVERDUE
                                </Badge>
                              )}
                            </div>
                            <span className="text-[10px] text-text-muted font-medium">Phone Slot: {lead.parent?.phone_number || '—'}</span>
                            <span className={`text-[9px] ${isOverdue ? 'text-error font-bold' : 'text-text-subtle'}`}>Follow-up set: {dateFormatted}</span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 select-none">
                            <Button variant="outline" size="sm" className="py-1 px-2 text-[10px] border-border-color text-text" onClick={(e) => { e.stopPropagation(); handleOpenLeadWorkspace(lead); }}>
                              Open
                            </Button>
                            <Button variant="ghost" size="sm" className="py-1 px-2 text-[10px] text-emerald-400 hover:bg-emerald-950/40" onClick={async (e) => { e.stopPropagation(); handleOpenLeadWorkspace(lead); }}>
                              Complete
                            </Button>
                            <Button variant="ghost" size="sm" className="py-1 px-2 text-[10px] text-amber-400 hover:bg-amber-950/40" onClick={async (e) => { e.stopPropagation(); const tomorrow = new Date(Date.now() + 86400000).toISOString(); await saveFollowupAction(lead.lead_id, { followup_date: tomorrow.split('T')[0], followup_time: '10:00', reminder: '15m', priority: 'medium', remarks: 'Snoozed by 24h' }); toast.success('Snoozed', 'Follow-up snoozed by 24 hours.'); refreshData(); }}>
                              Snooze
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

            {/* Pipeline Stage Summary Funnel */}
            <div className="lg:col-span-1 flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted select-none">
                Pipeline stage overview
              </h3>

              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm select-none">
                <CardContent className="p-4 flex flex-col gap-3">
                  {workspaceData.pipelineSummary.map((stage) => {
                    const maxVal = Math.max(...workspaceData.pipelineSummary.map(s => s.count)) || 1
                    const widthPercent = Math.max(Math.round((stage.count / maxVal) * 100), 4)
                    
                    return (
                      <div key={stage.stage} className="flex flex-col gap-1 text-[11px]">
                        <div className="flex justify-between font-medium">
                          <span className="text-text-muted">{stage.stage}</span>
                          <span className="font-bold text-text">{stage.count}</span>
                        </div>
                        <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden border border-slate-900">
                          <div
                            className="bg-accent h-1.5 rounded-full"
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            </div>

          </div>

          {/* SECTION 4: Today's Activities Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Upcoming Follow-ups */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted select-none">
                Upcoming follow-ups
              </h3>
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm select-text">
                <CardContent className="p-4 flex flex-col gap-2.5 max-h-[300px] overflow-y-auto">
                  {workspaceData.activities.upcomingFollowups.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic select-none">
                      No upcoming follow-up schedules.
                    </div>
                  ) : (
                    workspaceData.activities.upcomingFollowups.map(l => (
                      <div key={l.lead_id} className="p-2.5 bg-surface-3 border border-border-color/30 rounded-lg flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-text">{l.parent?.parent_name}</span>
                          <span className="text-[8px] text-text-subtle font-mono">{l.lead_no}</span>
                        </div>
                        <span className="text-[10px] text-text-muted">{l.next_followup_date ? fmtDate(l.next_followup_date, true) : '—'}</span>
                        <div className="flex justify-end select-none">
                          <button className="text-[10px] text-accent hover:underline font-bold" onClick={() => handleOpenLeadWorkspace(l)}>
                            Open Workspace
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Today's Demo Schedule */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted select-none">
                Today's demo classes
              </h3>
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm select-text">
                <CardContent className="p-4 flex flex-col gap-2.5 max-h-[300px] overflow-y-auto">
                  {workspaceData.activities.todayDemos.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic select-none">
                      No trial demos scheduled for today.
                    </div>
                  ) : (
                    workspaceData.activities.todayDemos.map(d => {
                      const tutor = employees.find(e => e.employee_id === d.tutor_id)
                      const tutorName = tutor ? `${tutor.first_name} ${tutor.last_name}` : 'Unassigned rep'
                      return (
                        <div key={d.demo_id} className="p-2.5 bg-surface-3 border border-border-color/30 rounded-lg flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-text">{d.subject} Demo</span>
                            <span className="text-[9px] text-accent font-bold">{d.demo_time.slice(0, 5)}</span>
                          </div>
                          <span className="text-[10px] text-text-muted">Tutor Rep: {tutorName}</span>
                          {d.meeting_link && (
                            <a href={d.meeting_link} target="_blank" rel="noreferrer" className="text-[9px] text-accent hover:underline font-bold flex items-center gap-1 select-none">
                              <ExternalLink size={8} /> Join link
                            </a>
                          )}
                        </div>
                      )
                    })
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recently Updated Leads */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted select-none">
                Recently updated leads
              </h3>
              <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm select-text">
                <CardContent className="p-4 flex flex-col gap-2.5 max-h-[300px] overflow-y-auto">
                  {workspaceData.activities.recentlyUpdatedLeads.length === 0 ? (
                    <div className="text-center py-6 text-text-subtle text-xs italic select-none">
                      No lead records updated recently.
                    </div>
                  ) : (
                    workspaceData.activities.recentlyUpdatedLeads.map(l => (
                      <div key={l.lead_id} className="p-2.5 bg-surface-3 border border-border-color/30 rounded-lg flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-text">{l.parent?.parent_name}</span>
                          <Badge variant={getLeadStatusVariant(l.lead_status)} className="text-[8px] py-0 px-1 font-bold">
                            {l.lead_status}
                          </Badge>
                        </div>
                        <span className="text-[9px] text-text-subtle font-mono">Sync: {fmtDate(l.updated_at, true)}</span>
                        <div className="flex justify-end select-none">
                          <button className="text-[10px] text-accent hover:underline font-bold" onClick={() => handleOpenLeadWorkspace(l)}>
                            Open Workspace
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

          </div>

          {/* SECTION 5: Quick Actions Panel */}
          <Card className="border-border-color/30 bg-surface/40 backdrop-blur-sm select-none">
            <CardContent className="p-5 flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted border-b border-border-color/30 pb-2">
                Quick workspace actions shortcuts
              </h3>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="outline" size="sm" className="bg-surface-2/40 border-border-color/30 text-text hover:bg-surface hover:text-white" onClick={() => triggerQuickAction('all', LeadStatus.NEW)}>
                  Open New Leads
                </Button>
                <Button variant="outline" size="sm" className="bg-surface-2/40 border-border-color/30 text-text hover:bg-surface hover:text-white" onClick={() => triggerQuickAction('today')}>
                  Today's Follow-ups
                </Button>
                <Button variant="outline" size="sm" className="bg-surface-2/40 border-border-color/30 text-text hover:bg-surface hover:text-white" onClick={() => triggerQuickAction('my')}>
                  My Leads List
                </Button>
                <Button variant="outline" size="sm" className="bg-surface-2/40 border-border-color/30 text-text hover:bg-surface hover:text-white" onClick={() => triggerQuickAction('all')}>
                  All Opportunities
                </Button>
                <Button variant="outline" size="sm" className="bg-surface-2/40 border-border-color/30 text-text hover:bg-surface hover:text-white" onClick={() => triggerQuickAction('lost')}>
                  Lost Leads Portfolio
                </Button>
                <Button variant="outline" size="sm" className="bg-surface-2/40 border-border-color/30 text-text hover:bg-surface hover:text-white" onClick={() => triggerQuickAction('archived')}>
                  Archived Leads Portfolio
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      )}

      {/* RENDER TAB: Leads Registry Directory list select-text */}
      {activeTab === 'directory' && (
        <div className="flex flex-col gap-4 select-text">
          
          {/* Filters Bar select-none */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface/30 border border-border-color/30 p-4 rounded-xl select-none">
            
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filterMode === 'all' && filterStage === 'all' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => { setFilterMode('all'); setFilterStage('all'); }}
                className="py-1 px-3 text-[11px]"
              >
                All Leads
              </Button>
              <Button
                variant={filterMode === 'today' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => { setFilterMode('today'); setFilterStage('all'); }}
                className="py-1 px-3 text-[11px]"
              >
                Today's Follow-up
              </Button>
              <Button
                variant={filterMode === 'my' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => { setFilterMode('my'); setFilterStage('all'); }}
                className="py-1 px-3 text-[11px]"
              >
                My Assigned
              </Button>
              <Button
                variant={filterMode === 'lost' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => { setFilterMode('lost'); setFilterStage('all'); }}
                className="py-1 px-3 text-[11px]"
              >
                Lost
              </Button>
              <Button
                variant={filterMode === 'archived' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => { setFilterMode('archived'); setFilterStage('all'); }}
                className="py-1 px-3 text-[11px]"
              >
                Archived
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-center">
              <div className="relative">
                <Input
                  placeholder="Search parent/lead..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-surface-2 border-border-color/30 text-xs pl-7 pr-3 h-8"
                />
                <Search size={12} className="absolute left-2.5 top-2.5 text-text-subtle" />
              </div>

              <select
                value={filterSource}
                onChange={e => setFilterSource(e.target.value)}
                className="bg-surface-2 border-border-color/30 text-xs rounded-md px-2 py-1 text-text h-8 focus:border-accent outline-none"
              >
                <option value="all">All Sources</option>
                <option value="Facebook">Facebook</option>
                <option value="Google">Google Ads</option>
                <option value="Referral">Referral</option>
                <option value="Instagram">Instagram</option>
                <option value="Direct">Direct</option>
              </select>

              {/* Counsellor filter — hidden for counsellors since they only see their own leads */}
              {!isCounsellor && (
                <select
                  value={filterCounsellor}
                  onChange={e => setFilterCounsellor(e.target.value)}
                  className="bg-surface-2 border-border-color/30 text-xs rounded-md px-2 py-1 text-text h-8 focus:border-accent outline-none"
                >
                  <option value="all">All Eligible Sales Reps</option>
                  {(workspaceData.counsellors || []).map((emp: any) => (
                    <option key={emp.employee_id} value={emp.employee_id}>
                      {emp.first_name} {emp.last_name} ({emp.employee_no})
                    </option>
                  ))}
                </select>
              )}

              <select
                value={filterStage}
                onChange={e => setFilterStage(e.target.value)}
                className="bg-surface-2 border-border-color/30 text-xs rounded-md px-2 py-1 text-text h-8 focus:border-accent outline-none"
              >
                <option value="all">All Stages</option>
                <option value={LeadStatus.NEW}>New</option>
                <option value={LeadStatus.FIRST_CONTACT}>First Contact</option>
                <option value={LeadStatus.CONNECTED}>Connected</option>
                <option value={LeadStatus.QUALIFIED}>Qualified</option>
                <option value={LeadStatus.DEMO_SCHEDULED}>Demo Scheduled</option>
                <option value={LeadStatus.DEMO_COMPLETED}>Demo Completed</option>
                <option value={LeadStatus.INTERESTED}>Interested</option>
                <option value={LeadStatus.NEGOTIATION}>Negotiation</option>
                <option value={LeadStatus.PAID}>Paid</option>
                <option value={LeadStatus.ACADEMIC_HANDOVER}>Academic Handover</option>
              </select>
            </div>

          </div>

          {/* Slim Directory Leads Table */}
          <div className="bg-surface/20 border border-border-color/30 rounded-xl overflow-hidden shadow-md">
            <table className="w-full text-left border-collapse text-xs select-text">
              <thead>
                <tr className="border-b border-border-color/30 bg-surface-2 text-text-muted font-bold select-none">
                  <th className="p-3">Parent Name</th>
                  <th className="p-3">Contact Number</th>
                  <th className="p-3">Assigned rep</th>
                  <th className="p-3">Pipeline Stage</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeadsForTable.length === 0 ? (
                  <tr className="select-none">
                    <td colSpan={7} className="p-10 text-center text-text-subtle italic">
                      No leads matching current search/filter criteria found in workspace repository.
                    </td>
                  </tr>
                ) : (
                  filteredLeadsForTable.map((lead) => (
                    <tr key={lead.lead_id} className="border-b border-border-color/30 hover:bg-surface/20 transition-colors">
                      <td className="p-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-text">{lead.parent?.parent_name || 'Guardian'}</span>
                          <span className="text-[10px] text-text-subtle font-mono">{lead.lead_no}</span>
                        </div>
                      </td>
                      <td className="p-3 font-medium text-text">{lead.parent?.phone_number || '—'}</td>
                      <td className="p-3 text-text-muted">
                        {lead.assigned_sales_id ? `Rep: ${lead.assigned_sales_id.slice(0, 8)}` : 'Unassigned'}
                      </td>
                      <td className="p-3">
                        <Badge variant={getLeadStatusVariant(lead.lead_status)} className="text-[9px] font-bold">
                          {lead.lead_status}
                        </Badge>
                      </td>
                      <td className="p-3 text-text-muted uppercase tracking-wider text-[10px] font-semibold">{lead.lead_source}</td>
                      <td className="p-3">
                        {lead.priority ? (
                          <Badge variant={getLeadPriorityVariant(lead.priority)} outline className="text-[8px] scale-90">
                            {lead.priority.toLowerCase()}
                          </Badge>
                        ) : '—'}
                      </td>
                      <td className="p-3 select-none">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            variant="primary"
                            size="sm"
                            className="bg-accent hover:bg-accent-hover text-white py-1 px-2.5 h-7 min-h-7 text-[10px]"
                            onClick={() => handleOpenLeadWorkspace(lead)}
                          >
                            Open
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-border-color text-text hover:bg-surface-2 p-1 h-7 w-7 flex items-center justify-center"
                            onClick={() => handleInitiateWhatsApp(lead.parent?.phone_number || '', lead.lead_id)}
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare size={12} />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-border-color text-text hover:bg-surface-2 p-1 h-7 w-7 flex items-center justify-center"
                            onClick={() => handleInitiateCall(lead.parent?.phone_number || '', lead.lead_id)}
                            title="Call customer"
                          >
                            <Phone size={12} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-text-muted hover:text-white p-1 h-7 w-7 flex items-center justify-center"
                            onClick={() => handleCopyNumber(lead.parent?.phone_number || '')}
                            title="Copy number"
                          >
                            <Copy size={12} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* RENDER TAB: Performance Reports tab select-text */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 select-text">
          
          {/* Reports Navigation Sidebar select-none */}
          <div className="lg:col-span-1 flex flex-col gap-2 bg-surface/30 border border-border-color/30 p-4 rounded-xl h-fit select-none">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2 border-b border-border-color/30 pb-2">
              Workspace Reports
            </h3>
            {/* Management reports are restricted to CEO and Sales Head roles */}
            {(isCounsellor ? [
              'Executive Revenue Summary',
              'Lead Activity Report',
              'Demo Report',
              'Follow-up Report',
              'Lost Leads Report',
              'Pipeline Conversion Report'
            ] : [
              'Executive Revenue Summary',
              'Lead Activity Report',
              'Demo Report',
              'Follow-up Report',
              'Lost Leads Report',
              'Counsellor Performance Report',
              'Pipeline Conversion Report',
              'Revenue Report',
              'Admission Report',
              'Assignment Report',
              'Conversion Report'
            ]).map((report) => (
              <button
                key={report}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold transition-all border ${
                  activeReport === report
                    ? 'bg-accent/10 border-accent text-accent'
                    : 'bg-surface-2/40 border-border-color/30 text-text-muted hover:bg-surface hover:text-text'
                }`}
                onClick={() => setActiveReport(report)}
              >
                {report}
              </button>
            ))}
            {isCounsellor && (
              <div className="mt-3 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[10px] text-amber-400 leading-normal">
                Management-level reports (Revenue, Admissions, Counsellor Performance) are accessible to Sales Head and CEO only.
              </div>
            )}
          </div>

          {/* Report Data Display */}
          <div className="lg:col-span-3 flex flex-col gap-4 bg-surface/10 border border-border-color/30 p-6 rounded-xl min-h-[400px]">
            
            <div className="flex items-center justify-between border-b border-border-color/30 pb-4 select-none">
              <div>
                <h2 className="text-lg font-bold text-text">{activeReport}</h2>
                <p className="text-xs text-text-muted">Generated on {reportDateStr} • Live query</p>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-border-color text-text hover:bg-surface-2" onClick={printReport}>
                  <Printer size={14} className="mr-1.5" /> Print / Export PDF
                </Button>
              </div>
            </div>

            {/* Report Table Grid */}
            <div className="overflow-x-auto mt-4 border border-border-color/30 rounded-lg">
              <table className="w-full text-left border-collapse text-xs select-text">
                <thead>
                  <tr className="bg-surface-3 text-text-muted font-bold border-b border-border-color/30 select-none">
                    {getReportData().headers.map((h: string, idx: number) => (
                      <th key={idx} className="p-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getReportData().rows.map((row: any[], rowIdx: number) => (
                    <tr key={rowIdx} className="border-b border-slate-900 hover:bg-surface/10">
                      {row.map((cell: any, cellIdx: number) => (
                        <td key={cellIdx} className="p-3 text-text font-medium">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {activeTab === ('roundrobin' as any) && isMgmt && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in select-text">
          {/* Active / Inactive Counsellor Management List */}
          <div className="lg:col-span-2 flex flex-col gap-4 bg-surface/30 border border-border-color/30 p-6 rounded-xl">
            <div>
              <h2 className="text-base font-bold text-text">Active / Inactive Counsellor Management</h2>
              <p className="text-xs text-text-muted mt-0.5">Toggle sales counsellors to define who is active in the Round Robin queue.</p>
            </div>
            
            <div className="overflow-hidden border border-border-color/30 rounded-lg mt-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-3 text-text-muted font-bold border-b border-border-color/30">
                    <th className="p-3">Employee Name</th>
                    <th className="p-3">Employee No</th>
                    <th className="p-3">Current Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(workspaceData.counsellors || []).map((c: any) => (
                    <tr key={c.employee_id} className="border-b border-slate-900 hover:bg-surface/10 transition-colors">
                      <td className="p-3 font-semibold text-text">
                        {c.first_name} {c.last_name}
                      </td>
                      <td className="p-3 text-text-muted font-medium">
                        {c.employee_no}
                      </td>
                      <td className="p-3">
                        <Badge variant={c.status === 'Active' ? 'success' : 'neutral'} className="font-bold">
                          {c.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          variant={c.status === 'Active' ? 'danger' : 'primary'}
                          size="sm"
                          className="px-2.5 py-1 text-[10px]"
                          onClick={async () => {
                            setIsWorkspaceLoading(true)
                            const res = await toggleCounsellorStatusAction(c.employee_id, c.status)
                            if (res.success) {
                              toast.success('Status Toggled', `Counsellor ${c.first_name} is now ${c.status === 'Active' ? 'Inactive' : 'Active'}.`)
                              await refreshData()
                            } else {
                              toast.error('Toggle Failed', res.error || 'Failed to toggle status.')
                            }
                            setIsWorkspaceLoading(false)
                          }}
                        >
                          {c.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {(workspaceData.counsellors || []).length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-text-subtle font-medium">
                        No Sales Counsellors registered in the database hierarchy.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Round Robin Queue Status Widget */}
          <div className="flex flex-col gap-4 bg-surface/30 border border-border-color/30 p-6 rounded-xl">
            <div>
              <h2 className="text-base font-bold text-text">Round Robin Queue</h2>
              <p className="text-xs text-text-muted mt-0.5">Live state tracking for automated lead distribution.</p>
            </div>

            <div className="flex flex-col gap-3.5 mt-2 bg-surface-3 border border-border-color/30 p-4 rounded-lg">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Queue Routing Order</span>
                <span className="text-xs font-bold text-accent leading-normal">
                  {workspaceData.roundRobinInfo?.order || 'No active counsellors.'}
                </span>
              </div>

              <div className="border-t border-slate-900 my-1"></div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Last Assigned Lead</span>
                <span className="text-xs font-semibold text-text">
                  {workspaceData.roundRobinInfo?.lastAssignedLeadNo || '—'}
                </span>
                <span className="text-[10px] text-text-muted">
                  Assigned to: <span className="font-bold text-text">{workspaceData.roundRobinInfo?.lastAssignedCounsellorName || '—'}</span>
                </span>
              </div>

              <div className="border-t border-slate-900 my-1"></div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Next Assignment Position</span>
                <span className="text-xs font-bold text-emerald-400">
                  {workspaceData.roundRobinInfo?.nextAssignmentCounsellorName || '—'}
                </span>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-border-color/30 text-right">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-border-color text-text hover:bg-surface-2 hover:text-white"
                onClick={async () => {
                  setIsWorkspaceLoading(true)
                  const res = await resetRoundRobinQueueAction()
                  if (res.success) {
                    toast.success('Queue Reset Success', 'Round Robin queue has been reset to starting position A.')
                    await refreshData()
                  } else {
                    toast.error('Reset Failed', res.error || 'Failed to reset queue.')
                  }
                  setIsWorkspaceLoading(false)
                }}
              >
                Reset Round Robin Queue
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Register Referral Lead */}
      <Modal
        isOpen={isReferralModalOpen}
        onClose={() => setIsReferralModalOpen(false)}
        title="Register Referral Lead"
        description="Enter guardian & student details to register a new referral lead into the sales pipeline."
      >
        <form onSubmit={handleRegisterReferral} className="flex flex-col gap-4">
          <fieldset disabled={isReadOnly} className="flex flex-col gap-4 border-none p-0 m-0 min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Guardian / Parent Name"
              placeholder="e.g. Ramesh Varma"
              value={refParentName}
              onChange={e => setRefParentName(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              placeholder="e.g. 9876543210"
              value={refPhone}
              onChange={e => setRefPhone(e.target.value)}
              required
            />
          </div>

          <Input
            label="Email Address (Optional)"
            type="email"
            placeholder="e.g. ramesh@example.com"
            value={refEmail}
            onChange={e => setRefEmail(e.target.value)}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Student Full Name"
              placeholder="e.g. Aarav Varma"
              value={refStudentName}
              onChange={e => setRefStudentName(e.target.value)}
            />
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text">Grade Level</label>
              <select
                className="bg-surface border border-border-color rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                value={refGradeId}
                onChange={e => setRefGradeId(e.target.value)}
              >
                <option value="">— Select Grade —</option>
                {grades.map(g => (
                  <option key={g.grade_id} value={g.grade_id}>{g.grade_name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text">Syllabus / Board</label>
              <select
                className="bg-surface border border-border-color rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                value={refSyllabusId}
                onChange={e => setRefSyllabusId(e.target.value)}
              >
                <option value="">— Select Syllabus —</option>
                {syllabus.map(s => (
                  <option key={s.syllabus_id} value={s.syllabus_id}>{s.syllabus_name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Assign Sales Counsellor Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text">
              Assign Sales Counsellor <span className="text-rose-400">*</span>
            </label>
            <select
              className="bg-surface border border-border-color rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
              value={refAssignedTo}
              onChange={e => setRefAssignedTo(e.target.value)}
              required
            >
              <option value="">— Select Eligible Sales Counsellor —</option>
              {userContext?.isSalesHead
                ? (workspaceData.counsellors || [])
                    .filter((c: any) => c.status === 'Active')
                    .map((c: any) => (
                      <option key={c.employee_id} value={c.employee_id}>
                        {c.first_name} {c.last_name} ({c.employee_no})
                      </option>
                    ))
                : employees.map((e: any) => (
                    <option key={e.employee_id} value={e.employee_id}>
                      {e.first_name} {e.last_name} ({e.employee_no})
                    </option>
                  ))
              }
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsReferralModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmittingReferral}
            >
              {isSubmittingReferral ? 'Registering...' : 'Register Referral Lead'}
            </Button>
          </div>
          </fieldset>
        </form>
      </Modal>

    </div>
  )
}

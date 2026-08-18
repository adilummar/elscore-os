import { LeadRepository, type LeadWithParent, type RawLead } from '@/repositories/LeadRepository'
import { ParentRepository } from '@/repositories/ParentRepository'
import { DemoRepository } from '@/repositories/DemoRepository'
import { AdmissionRepository } from '@/repositories/AdmissionRepository'
import { PaymentRepository } from '@/repositories/PaymentRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { EmployeeRoleRepository } from '@/repositories/EmployeeRoleRepository'
import { RoleRepository } from '@/repositories/RoleRepository'
import { OperationalAssignmentRepository } from '@/repositories/OperationalAssignmentRepository'
import { LeadStatus } from '@/lib/constants/leadStatus'

export interface PipelineStageCount {
  stage: string
  count: number
}

export interface SalesPerformanceMetrics {
  totalLeads: number
  closedWonCount: number
  closedLostCount: number
  conversionRate: number
  totalRevenue: number
  salesTarget: number
  targetProgress: number

  // New KPIs
  todayNewLeads: number
  todayFollowups: number
  overdueFollowups: number
  demoBookedToday: number
  demoCompletedToday: number
  admissionsClosedToday: number
  revenueGeneratedToday: number
  avgResponseTimeMinutes: number
}

export interface SalesWorkspaceData {
  priorityQueue: LeadWithParent[]
  kpis: SalesPerformanceMetrics
  pipelineSummary: PipelineStageCount[]
  activities: {
    upcomingFollowups: LeadWithParent[]
    todayDemos: any[]
    recentlyUpdatedLeads: LeadWithParent[]
  }
  leads: LeadWithParent[]
  admissions?: any[]
  payments?: any[]
  demos?: any[]
  counsellors?: any[]
  roundRobinInfo?: {
    order: string
    lastAssignedLeadNo: string
    lastAssignedCounsellorName: string
    nextAssignmentCounsellorName: string
  }
}

export class SalesService {
  /**
   * Generates a complete bundle of Sales Workspace data (dashboard & listings)
   * aligned with the user's role and permission scope.
   */
  static async getSalesWorkspaceData(
    employeeId: string,
    roleContext: { isCEO: boolean; isSalesHead: boolean; isSalesCounsellor: boolean; isMarketing: boolean; isExecManager?: boolean }
  ): Promise<SalesWorkspaceData> {
    const todayStr = new Date().toISOString().split('T')[0]
    const now = new Date()

    // Helper: safely convert a Prisma Date object OR an ISO string to YYYY-MM-DD
    const toDateStr = (d: Date | string | null | undefined): string => {
      if (!d) return ''
      if (d instanceof Date) return d.toISOString().split('T')[0]
      return String(d).split('T')[0]
    }

    // 1. Fetch raw leads based on role visibility
    let rawLeads: RawLead[] = []
    if (roleContext.isCEO || roleContext.isSalesHead || roleContext.isMarketing || roleContext.isExecManager) {
      // Admin/Marketing/Exec Manager sees all leads
      rawLeads = await LeadRepository.getLeads()
    } else {
      // Counsellor sees only their assigned leads
      rawLeads = await LeadRepository.getLeadsByAssignedSalesId(employeeId)
    }

    // Enrich leads with parent profiles
    const parentIds = Array.from(new Set(rawLeads.map(l => l.parent_id).filter(Boolean)))
    const parents = await ParentRepository.getParentsByIds(parentIds)
    const parentMap = new Map(parents.map(p => [p.parent_id, p]))

    const leads: LeadWithParent[] = rawLeads.map(l => ({
      ...l,
      parent: parentMap.get(l.parent_id) || null
    }))

    // 2. Fetch all Demos for active leads context
    const leadIds = leads.map(l => l.lead_id)
    let demos: any[] = []
    let payments: any[] = []
    let admissions: any[] = []

    if (leadIds.length > 0) {
      // Query related records via repositories
      demos = await DemoRepository.getDemosByLeadIds(leadIds)
      admissions = await AdmissionRepository.getAdmissionsByLeadIds(leadIds)

      const admissionIds = admissions.map(a => a.admission_id)
      if (admissionIds.length > 0) {
        payments = await PaymentRepository.getPaymentsByAdmissionIds(admissionIds)
      }
    }

    // 3. Assemble Section 1: Today's Priority Queue
    // Priority order: 1. Overdue Follow-ups, 2. Today's Follow-ups, 3. New Assigned Leads, 4. Active Opportunities
    const overdueLeads = leads.filter(l =>
      l.status === 'active' &&
      l.next_followup_date &&
      new Date(l.next_followup_date) < now &&
      l.lead_status !== LeadStatus.ACADEMIC_HANDOVER &&
      l.lead_status !== LeadStatus.PAID
    )

    const todayFollowupLeads = leads.filter(l =>
      l.status === 'active' &&
      l.next_followup_date &&
      toDateStr(l.next_followup_date) === todayStr &&
      !overdueLeads.some(ol => ol.lead_id === l.lead_id)
    )

    const newAssignedLeads = leads.filter(l =>
      l.status === 'active' &&
      l.lead_status === LeadStatus.NEW &&
      !overdueLeads.some(ol => ol.lead_id === l.lead_id) &&
      !todayFollowupLeads.some(tl => tl.lead_id === l.lead_id)
    )

    const activeOpportunityLeads = leads.filter(l =>
      l.status === 'active' &&
      [LeadStatus.FIRST_CONTACT, LeadStatus.CONNECTED, LeadStatus.QUALIFIED, LeadStatus.DEMO_SCHEDULED, LeadStatus.DEMO_COMPLETED, LeadStatus.INTERESTED, LeadStatus.NEGOTIATION].includes(l.lead_status as LeadStatus) &&
      !overdueLeads.some(ol => ol.lead_id === l.lead_id) &&
      !todayFollowupLeads.some(tl => tl.lead_id === l.lead_id) &&
      !newAssignedLeads.some(nl => nl.lead_id === l.lead_id)
    )

    const priorityQueue: LeadWithParent[] = []
    const queueSet = new Set<string>()
    const addToQueue = (list: LeadWithParent[]) => {
      list.forEach(item => {
        if (!queueSet.has(item.lead_id)) {
          queueSet.add(item.lead_id)
          priorityQueue.push(item)
        }
      })
    }
    addToQueue(overdueLeads)
    addToQueue(todayFollowupLeads)
    addToQueue(newAssignedLeads)
    addToQueue(activeOpportunityLeads)

    // 4. Assemble Section 2: KPI Metrics
    const totalLeads = leads.length
    const closedWonCount = leads.filter(l =>
      l.lead_status === LeadStatus.PAID || l.lead_status === LeadStatus.ACADEMIC_HANDOVER
    ).length
    const closedLostCount = leads.filter(l =>
      l.status === 'lost' || [LeadStatus.LOST, LeadStatus.JUNK, LeadStatus.NOT_INTERESTED].includes(l.lead_status as LeadStatus)
    ).length
    const conversionRate = totalLeads > 0 ? Math.round((closedWonCount / totalLeads) * 100) : 0

    // created_at is a Date object from Prisma — use toDateStr() helper
    const todayNewLeads = leads.filter(l => toDateStr(l.created_at) === todayStr).length
    const todayFollowups = todayFollowupLeads.length
    const overdueFollowups = overdueLeads.length

    const demoBookedToday = demos.filter(d => toDateStr(d.created_at) === todayStr || toDateStr(d.demo_date) === todayStr).length
    const demoCompletedToday = demos.filter(d => d.demo_status === 'Completed' && toDateStr(d.updated_at) === todayStr).length
    const admissionsClosedToday = admissions.filter(a => toDateStr(a.created_at) === todayStr).length

    const completedPayments = payments.filter(p => p.payment_status === 'Completed')
    const totalRevenue = completedPayments.reduce((sum: number, p: any) => sum + Number(p.amount_paid), 0)
    const revenueGeneratedToday = completedPayments
      .filter((p: any) => toDateStr(p.created_at) === todayStr || toDateStr(p.payment_date) === todayStr)
      .reduce((sum: number, p: any) => sum + Number(p.amount_paid), 0)

    const respondedLeads = leads.filter(l => l.first_response_at && l.created_at)
    let avgResponseTimeMinutes = 0
    if (respondedLeads.length > 0) {
      const totalDiff = respondedLeads.reduce((sum, l) => {
        const diffMs = new Date(l.first_response_at!).getTime() - new Date(l.created_at).getTime()
        return sum + (diffMs / 1000 / 60)
      }, 0)
      avgResponseTimeMinutes = Math.round(totalDiff / respondedLeads.length)
    }

    const salesTarget = 5
    const targetProgress = Math.min(Math.round((closedWonCount / salesTarget) * 100), 100)

    const kpis: SalesPerformanceMetrics = {
      totalLeads,
      closedWonCount,
      closedLostCount,
      conversionRate,
      totalRevenue,
      salesTarget,
      targetProgress,
      todayNewLeads,
      todayFollowups,
      overdueFollowups,
      demoBookedToday,
      demoCompletedToday,
      admissionsClosedToday,
      revenueGeneratedToday,
      avgResponseTimeMinutes
    }

    // 5. Assemble Section 3: Pipeline Stages Summary
    const stageMap = new Map<string, number>()
    const pipelineStages = [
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
      LeadStatus.LOST,
      LeadStatus.JUNK
    ]
    pipelineStages.forEach(stage => stageMap.set(stage, 0))
    leads.forEach(l => {
      if (stageMap.has(l.lead_status)) {
        stageMap.set(l.lead_status, (stageMap.get(l.lead_status) || 0) + 1)
      }
    })
    const pipelineSummary: PipelineStageCount[] = Array.from(stageMap.entries()).map(([stage, count]) => ({
      stage,
      count
    }))

    // 6. Assemble Section 4: Activities Feed
    const upcomingFollowups = leads
      .filter(l => l.next_followup_date && new Date(l.next_followup_date) >= now && l.status === 'active')
      .sort((a, b) => new Date(a.next_followup_date!).getTime() - new Date(b.next_followup_date!).getTime())
      .slice(0, 10)

    const todayDemos = demos
      .filter(d => d.demo_date === todayStr)
      .sort((a, b) => a.demo_time.localeCompare(b.demo_time))

    const recentlyUpdatedLeads = [...leads]
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 10)

    // Fetch all Sales Counsellors for configuration management
    let counsellors: any[] = []
    let roundRobinInfo = {
      order: 'No active counsellors found.',
      lastAssignedLeadNo: '—',
      lastAssignedCounsellorName: '—',
      nextAssignmentCounsellorName: '—'
    }

    const roles = await RoleRepository.listRoles()
    const rcRole = roles.find(r => r.name === 'Sales Counsellor')
    if (rcRole) {
      const erMappings = await EmployeeRoleRepository.listRolesByEmployeeId(rcRole.role_id)
      if (erMappings && erMappings.length > 0) {
        const cIds = erMappings.map(m => m.employee_id)
        const cData = await EmployeeRepository.getEmployeesByIds(cIds)
        counsellors = cData || []
      }
    }

    const activeCounsellorsList = counsellors.filter(c => c.status === 'Active').sort((a, b) => a.employee_no.localeCompare(b.employee_no))
    if (activeCounsellorsList.length > 0) {
      roundRobinInfo.order = activeCounsellorsList.map(c => `${c.first_name} ${c.last_name} (${c.employee_no})`).join(' → ')

      // Determine last assigned lead and next position
      let resetAt = new Date(0).toISOString()
      try {
        const fs = require('fs')
        const path = require('path')
        const configPath = path.join(process.cwd(), 'src/lib/round_robin_reset.json')
        if (fs.existsSync(configPath)) {
          const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
          if (config.resetAt) {
            resetAt = config.resetAt
          }
        }
      } catch (err) {
        // ignore
      }

      const lastAsg = await OperationalAssignmentRepository.findLastLeadAssignment(resetAt)

      if (lastAsg) {
        const leadData = await LeadRepository.getLeadById(lastAsg.entity_id)
        const lastC = activeCounsellorsList.find(c => c.employee_id === lastAsg.assigned_to)
        roundRobinInfo.lastAssignedLeadNo = leadData?.lead_no || 'Unresolved'
        roundRobinInfo.lastAssignedCounsellorName = lastC ? `${lastC.first_name} ${lastC.last_name}` : 'Inactive/Deleted Rep'

        let lastIdx = activeCounsellorsList.findIndex(c => c.employee_id === lastAsg.assigned_to)
        let nextIdx = 0
        if (lastIdx !== -1) {
          nextIdx = (lastIdx + 1) % activeCounsellorsList.length
        }
        const nextC = activeCounsellorsList[nextIdx]
        roundRobinInfo.nextAssignmentCounsellorName = `${nextC.first_name} ${nextC.last_name} (${nextC.employee_no})`
      } else {
        roundRobinInfo.lastAssignedLeadNo = 'None since last reset'
        roundRobinInfo.lastAssignedCounsellorName = '—'
        const nextC = activeCounsellorsList[0]
        roundRobinInfo.nextAssignmentCounsellorName = `${nextC.first_name} ${nextC.last_name} (${nextC.employee_no})`
      }
    }

    return {
      priorityQueue,
      kpis,
      pipelineSummary,
      activities: {
        upcomingFollowups,
        todayDemos,
        recentlyUpdatedLeads
      },
      leads,
      admissions,
      payments,
      demos,
      counsellors,
      roundRobinInfo
    }
  }

}
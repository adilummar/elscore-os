'use server'

import { revalidatePath } from 'next/cache'
import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { PlatformService } from '@/services/PlatformService'
import { ReportingRelationshipRepository } from '@/repositories/ReportingRelationshipRepository'
import { EmploymentAssignmentRepository } from '@/repositories/EmploymentAssignmentRepository'
import type { RawHistory } from '@/repositories/HistoryRepository'

// ============================================================
// Shared typed response wrapper
// ============================================================

type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string }

// ============================================================
// History filter input schemas (manual lightweight safeParse)
// ============================================================

/** Input type for history listing / filter operations. */
export interface HistoryFilterInput {
  performerId?: string
  departmentId?: string
  limit?: number
  offset?: number
}

/** Input type for entity-scoped trail queries. */
export interface HistoryEntityInput {
  entityName: string
  entityId: string
}

// ============================================================
// History Server Actions
// ============================================================

/**
 * Retrieves a single audit log entry by its primary key ID.
 * Requires: history.view permission.
 */
export async function viewHistoryAction(
  historyId: string
): Promise<ActionResult<RawHistory | null>> {
  // 1. Permission guard
  let scope: 'Own' | 'Team' | 'Department' | 'Organization'
  let currentEmployeeId: string
  try {
    scope = await verifyPermission('history.view')
    currentEmployeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Validate historyId
  if (!historyId || typeof historyId !== 'string') {
    return { success: false, error: 'A valid history ID is required.' }
  }

  // 3. Delegate to PlatformService
  try {
    const record = await PlatformService.getAuditLog(historyId)
    if (!record) return { success: true, data: null }

    // 4. Validate scope for this single record
    if (scope === 'Own') {
      if (record.performed_by !== currentEmployeeId) {
        return { success: false, error: 'Unauthorized to view this audit log.' }
      }
    } else if (scope === 'Team') {
      const activeRelationships = await ReportingRelationshipRepository.getActiveRelationships()
      const teamIds: string[] = [currentEmployeeId]
      
      const recurse = (managerId: string) => {
        const direct = activeRelationships.filter((r) => r.manager_id === managerId)
        for (const rel of direct) {
          if (!teamIds.includes(rel.employee_id)) {
            teamIds.push(rel.employee_id)
            recurse(rel.employee_id)
          }
        }
      }
      
      recurse(currentEmployeeId)
      if (!teamIds.includes(record.performed_by)) {
        return { success: false, error: 'Unauthorized to view this audit log.' }
      }
    } else if (scope === 'Department') {
      const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(currentEmployeeId)
      if (!activeAssignment || activeAssignment.department_id !== record.department_id) {
        return { success: false, error: 'Unauthorized to view this audit log.' }
      }
    }

    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to retrieve audit log.' }
  }
}

/**
 * Lists audit history for a specific entity, returning a chronological trail.
 * Requires: history.view permission.
 */
export async function viewEntityHistoryAction(
  input: HistoryEntityInput
): Promise<ActionResult<RawHistory[]>> {
  // 1. Permission guard
  let scope: 'Own' | 'Team' | 'Department' | 'Organization'
  let currentEmployeeId: string
  try {
    scope = await verifyPermission('history.view')
    currentEmployeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Validate input fields
  if (!input.entityName || typeof input.entityName !== 'string') {
    return { success: false, error: 'Entity name is required.' }
  }
  if (!input.entityId || typeof input.entityId !== 'string') {
    return { success: false, error: 'Entity ID is required.' }
  }

  // 3. Delegate to PlatformService
  try {
    const allRecords = await PlatformService.getEntityAuditTrail(input.entityName, input.entityId)
    
    // 4. Apply filter scoping
    let filteredRecords = allRecords
    if (scope === 'Own') {
      filteredRecords = allRecords.filter((r) => r.performed_by === currentEmployeeId)
    } else if (scope === 'Team') {
      const activeRelationships = await ReportingRelationshipRepository.getActiveRelationships()
      const teamIds: string[] = [currentEmployeeId]
      
      const recurse = (managerId: string) => {
        const direct = activeRelationships.filter((r) => r.manager_id === managerId)
        for (const rel of direct) {
          if (!teamIds.includes(rel.employee_id)) {
            teamIds.push(rel.employee_id)
            recurse(rel.employee_id)
          }
        }
      }
      
      recurse(currentEmployeeId)
      filteredRecords = allRecords.filter((r) => teamIds.includes(r.performed_by))
    } else if (scope === 'Department') {
      const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(currentEmployeeId)
      const deptId = activeAssignment?.department_id
      filteredRecords = allRecords.filter((r) => r.department_id === deptId)
    }

    return { success: true, data: filteredRecords }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to retrieve entity audit trail.' }
  }
}

/**
 * Lists audit logs with optional filters (performer, department, pagination).
 * Requires: history.filter permission.
 */
export async function filterHistoryAction(
  input: HistoryFilterInput
): Promise<ActionResult<RawHistory[]>> {
  // 1. Permission guard
  let scope: 'Own' | 'Team' | 'Department' | 'Organization'
  let currentEmployeeId: string
  try {
    scope = await verifyPermission('history.filter')
    currentEmployeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Coerce and validate numeric options
  const limit =
    typeof input.limit === 'number' && input.limit > 0
      ? Math.min(input.limit, 500)   // cap at 500 rows per request
      : 50
  const offset =
    typeof input.offset === 'number' && input.offset >= 0 ? input.offset : 0

  // 3. Apply permission scoping
  let performerId = input.performerId
  let performerIds: string[] | undefined = undefined
  let departmentId = input.departmentId

  if (scope === 'Own') {
    performerId = currentEmployeeId
    departmentId = undefined
  } else if (scope === 'Team') {
    try {
      const activeRelationships = await ReportingRelationshipRepository.getActiveRelationships()
      const teamIds: string[] = [currentEmployeeId]
      
      const recurse = (managerId: string) => {
        const direct = activeRelationships.filter((r) => r.manager_id === managerId)
        for (const rel of direct) {
          if (!teamIds.includes(rel.employee_id)) {
            teamIds.push(rel.employee_id)
            recurse(rel.employee_id)
          }
        }
      }
      
      recurse(currentEmployeeId)
      
      if (input.performerId) {
        if (teamIds.includes(input.performerId)) {
          performerId = input.performerId
        } else {
          performerId = currentEmployeeId
        }
      } else {
        performerIds = teamIds
      }
    } catch (err: any) {
      return { success: false, error: 'Failed to resolve team hierarchy: ' + err.message }
    }
  } else if (scope === 'Department') {
    try {
      const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(currentEmployeeId)
      if (!activeAssignment || !activeAssignment.department_id) {
        return { success: false, error: 'No active department assigned to user.' }
      }
      departmentId = activeAssignment.department_id
    } catch (err: any) {
      return { success: false, error: 'Failed to retrieve active assignment: ' + err.message }
    }
  }

  // 4. Delegate to PlatformService
  try {
    const records = await PlatformService.listAuditLogs({
      performerId,
      performerIds,
      departmentId,
      limit,
      offset,
    })
    return { success: true, data: records }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to filter audit logs.' }
  }
}

/**
 * Exports audit history as a serialised JSON array string.
 * The calling client is responsible for converting the string to a file download.
 * Applies the same filter criteria as filterHistoryAction.
 * Requires: history.export permission.
 */
export async function exportHistoryAction(
  input: HistoryFilterInput & { entityName?: string; entityId?: string }
): Promise<ActionResult<string>> {
  // 1. Permission guard
  let scope: 'Own' | 'Team' | 'Department' | 'Organization'
  let currentEmployeeId: string
  try {
    scope = await verifyPermission('history.export')
    currentEmployeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  // 2. Apply permission scoping
  let performerId = input.performerId
  let performerIds: string[] | undefined = undefined
  let departmentId = input.departmentId

  if (scope === 'Own') {
    performerId = currentEmployeeId
    departmentId = undefined
  } else if (scope === 'Team') {
    try {
      const activeRelationships = await ReportingRelationshipRepository.getActiveRelationships()
      const teamIds: string[] = [currentEmployeeId]
      
      const recurse = (managerId: string) => {
        const direct = activeRelationships.filter((r) => r.manager_id === managerId)
        for (const rel of direct) {
          if (!teamIds.includes(rel.employee_id)) {
            teamIds.push(rel.employee_id)
            recurse(rel.employee_id)
          }
        }
      }
      
      recurse(currentEmployeeId)
      
      if (input.performerId) {
        if (teamIds.includes(input.performerId)) {
          performerId = input.performerId
        } else {
          performerId = currentEmployeeId
        }
      } else {
        performerIds = teamIds
      }
    } catch (err: any) {
      return { success: false, error: 'Failed to resolve team hierarchy: ' + err.message }
    }
  } else if (scope === 'Department') {
    try {
      const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(currentEmployeeId)
      if (!activeAssignment || !activeAssignment.department_id) {
        return { success: false, error: 'No active department assigned to user.' }
      }
      departmentId = activeAssignment.department_id
    } catch (err: any) {
      return { success: false, error: 'Failed to retrieve active assignment: ' + err.message }
    }
  }

  // 3. Fetch records — up to 10 000 rows for exports
  try {
    let records: RawHistory[]

    if (input.entityName && input.entityId) {
      // Entity-scoped export
      const allRecords = await PlatformService.getEntityAuditTrail(input.entityName, input.entityId)
      
      if (scope === 'Own') {
        records = allRecords.filter((r) => r.performed_by === currentEmployeeId)
      } else if (scope === 'Team') {
        const activeRelationships = await ReportingRelationshipRepository.getActiveRelationships()
        const teamIds: string[] = [currentEmployeeId]
        
        const recurse = (managerId: string) => {
          const direct = activeRelationships.filter((r) => r.manager_id === managerId)
          for (const rel of direct) {
            if (!teamIds.includes(rel.employee_id)) {
              teamIds.push(rel.employee_id)
              recurse(rel.employee_id)
            }
          }
        }
        
        recurse(currentEmployeeId)
        records = allRecords.filter((r) => teamIds.includes(r.performed_by))
      } else if (scope === 'Department') {
        const activeAssignment = await EmploymentAssignmentRepository.getActiveAssignmentByEmployeeId(currentEmployeeId)
        const deptId = activeAssignment?.department_id
        records = allRecords.filter((r) => r.department_id === deptId)
      } else {
        records = allRecords
      }
    } else {
      // Global filtered export (cap at 10 000)
      records = await PlatformService.listAuditLogs({
        performerId,
        performerIds,
        departmentId,
        limit: 10_000,
        offset: 0,
      })
    }

    // 4. Serialise to JSON string — client will trigger file download
    const exportPayload = JSON.stringify(records, null, 2)

    // 5. Revalidate cache so any UI counts stay fresh
    revalidatePath('/dashboard/platform/history')

    return { success: true, data: exportPayload }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to export audit history.' }
  }
}

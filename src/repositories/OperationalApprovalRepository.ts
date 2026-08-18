import prisma from '@/lib/db/prisma'
import type { operational_approval, operational_approval_history, Prisma } from '@prisma/client'

export type OperationalApproval = operational_approval
export type OperationalApprovalHistory = operational_approval_history
export type ApprovalInsert = Prisma.operational_approvalUncheckedCreateInput
export type ApprovalHistoryInsert = Prisma.operational_approval_historyUncheckedCreateInput

export class OperationalApprovalRepository {
  static async createApproval(data: ApprovalInsert): Promise<OperationalApproval> {
    return prisma.operational_approval.create({ data })
  }

  static async getApprovalById(approvalId: string): Promise<OperationalApproval | null> {
    return prisma.operational_approval.findUnique({ where: { approval_id: approvalId } })
  }

  static async getActiveApprovalForEntity(entityType: string, entityId: string): Promise<OperationalApproval | null> {
    return prisma.operational_approval.findFirst({
      where: { entity_type: entityType, entity_id: entityId, status: 'Submitted' },
    })
  }

  static async updateApproval(
    approvalId: string,
    updates: Prisma.operational_approvalUncheckedUpdateInput
  ): Promise<OperationalApproval> {
    return prisma.operational_approval.update({
      where: { approval_id: approvalId },
      data: { ...updates, updated_at: new Date() },
    })
  }

  static async logApprovalHistory(data: ApprovalHistoryInsert): Promise<OperationalApprovalHistory> {
    return prisma.operational_approval_history.create({ data })
  }

  static async listApprovalHistoryForRequest(approvalId: string): Promise<OperationalApprovalHistory[]> {
    return prisma.operational_approval_history.findMany({
      where: { approval_id: approvalId },
      orderBy: { created_at: 'asc' },
    })
  }

  static async listApprovalsForApprover(approverId: string): Promise<OperationalApproval[]> {
    return prisma.operational_approval.findMany({
      where: { current_approver_id: approverId },
      orderBy: { created_at: 'desc' },
    })
  }
}
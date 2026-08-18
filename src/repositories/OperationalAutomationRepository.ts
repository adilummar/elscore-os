import prisma from '@/lib/db/prisma'
import type { operational_automation_rule, operational_automation_log, Prisma } from '@prisma/client'

export type OperationalAutomationRule = operational_automation_rule
export type OperationalAutomationLog = operational_automation_log
export type AutomationLogInsert = Prisma.operational_automation_logUncheckedCreateInput

export class OperationalAutomationRepository {
  static async listActiveRulesForEvent(triggerEvent: string): Promise<OperationalAutomationRule[]> {
    return prisma.operational_automation_rule.findMany({
      where: { trigger_event: triggerEvent, is_active: true },
    })
  }

  static async getRuleById(ruleId: string): Promise<OperationalAutomationRule | null> {
    return prisma.operational_automation_rule.findUnique({ where: { rule_id: ruleId } })
  }

  static async createAutomationRule(rule: Prisma.operational_automation_ruleUncheckedCreateInput): Promise<OperationalAutomationRule> {
    return prisma.operational_automation_rule.create({ data: rule })
  }

  static async logExecution(log: AutomationLogInsert): Promise<OperationalAutomationLog> {
    return prisma.operational_automation_log.create({ data: log })
  }

  static async updateExecutionLog(
    logId: string,
    updates: Prisma.operational_automation_logUncheckedUpdateInput
  ): Promise<OperationalAutomationLog> {
    return prisma.operational_automation_log.update({ where: { log_id: logId }, data: updates })
  }

  static async listFailedLogsPendingRetry(): Promise<OperationalAutomationLog[]> {
    const all = await prisma.operational_automation_log.findMany({ where: { status: 'Failed' } })
    return all.filter(l => l.retry_count < l.max_retries)
  }
}
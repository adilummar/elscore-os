import prisma from '@/lib/db/prisma'
import type { operational_escalation_rule, Prisma } from '@prisma/client'

export type OperationalEscalationRule = operational_escalation_rule

export class OperationalEscalationRepository {
  static async listActiveRulesForEntity(entityType: string): Promise<OperationalEscalationRule[]> {
    return prisma.operational_escalation_rule.findMany({
      where: { entity_type: entityType, is_active: true },
    })
  }

  static async createEscalationRule(rule: Prisma.operational_escalation_ruleUncheckedCreateInput): Promise<OperationalEscalationRule> {
    return prisma.operational_escalation_rule.create({ data: rule })
  }

  static async listAllRules(): Promise<OperationalEscalationRule[]> {
    return prisma.operational_escalation_rule.findMany({ orderBy: { created_at: 'desc' } })
  }
}
/**
 * leadUtils.ts
 * Shared utility functions for the Lead domain.
 * Contains pure mapping logic with no side effects.
 * Used by both LeadListClient and LeadDetailsDrawer.
 */

import type { BadgeProps } from '@/components/ui/Badge'
import { LeadStatus } from './constants/leadStatus'

/**
 * Maps a lead_status string to the corresponding Badge variant.
 * Supports exact PascalCase strings from Business Rule BR-033.
 */
export function getLeadStatusVariant(
  status: string
): NonNullable<BadgeProps['variant']> {
  switch (status) {
    case LeadStatus.QUALIFIED:
    case LeadStatus.DEMO_ATTENDED:
    case LeadStatus.DEMO_COMPLETED:
    case LeadStatus.INTERESTED:
    case LeadStatus.ENROLLED:
    case LeadStatus.PAID:
    case LeadStatus.ACADEMIC_HANDOVER:
      return 'success'
    case LeadStatus.NEW:
    case LeadStatus.CONNECTED:
    case LeadStatus.DEMO_BOOKED:
      return 'info'
    case LeadStatus.FIRST_CONTACT:
    case LeadStatus.DEMO_SCHEDULED:
    case LeadStatus.NEGOTIATION:
    case LeadStatus.DEMO_RESCHEDULED:
    case LeadStatus.NURTURE:
      return 'warning'
    case LeadStatus.NON_QUALIFIED:
      return 'danger'
    case LeadStatus.NOT_INTERESTED:
    case LeadStatus.LOST:
    case LeadStatus.JUNK:
    default:
      return 'neutral'
  }
}

/**
 * Maps a priority string to the corresponding Badge variant.
 */
export function getLeadPriorityVariant(
  priority: string
): NonNullable<BadgeProps['variant']> {
  const p = priority.toLowerCase()
  if (p === 'high') return 'danger'
  if (p === 'medium') return 'warning'
  return 'neutral'
}

import { redirect } from 'next/navigation'

/**
 * /dashboard/revenue/reports is superseded by the Reports tab inside
 * the Sales Workspace (/dashboard/revenue/sales).
 *
 * The Sales Workspace Reports tab provides all 11 role-gated report types
 * (CEO/Sales Head) or 6 reports (Sales Counsellor) with print/PDF export.
 *
 * This page redirects all traffic to the Sales Workspace.
 */
export default function RevenueReportsPage() {
  redirect('/dashboard/revenue/sales')
}

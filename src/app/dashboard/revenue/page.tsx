import { redirect } from 'next/navigation'

/**
 * /dashboard/revenue redirects to the Sales Workspace.
 * The Sales Workspace at /dashboard/revenue/sales is the
 * authoritative Revenue Engine entry point for the Sales Module.
 */
export default function RevenuePage() {
  redirect('/dashboard/revenue/sales')
}

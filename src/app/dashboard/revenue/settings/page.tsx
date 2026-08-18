import { redirect } from 'next/navigation'

/**
 * /dashboard/revenue/settings is not yet implemented.
 * Redirects to the Sales Workspace until Revenue Settings is built.
 */
export default function RevenueSettingsPage() {
  redirect('/dashboard/revenue/sales')
}

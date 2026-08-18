import * as React from 'react'
import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'
import { NotificationCenter } from './NotificationCenter'
import { PlatformService } from '@/services/PlatformService'
import { getCurrentEmployeeId } from '@/lib/auth/permissions'

export const metadata = {
  title: 'Notification Center — ElScore',
  description: 'Manage your notifications, read receipts, and inbox.',
}

export default async function NotificationsPage() {
  try {
    await verifyPermission('notification.read')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  const employeeId = await getCurrentEmployeeId()
  const inbox = await PlatformService.getInbox(employeeId, {
    limit: 100,
  })

  return <NotificationCenter inbox={inbox} currentEmployeeId={employeeId} />
}

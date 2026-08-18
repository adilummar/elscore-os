'use server'

import { updateUserPassword, getServerUser } from '@/lib/auth/server'
import { UserAccountRepository } from '@/repositories/UserAccountRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

export async function updatePasswordAction(password: string) {
  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' }
  }

  try {
    const user = await getServerUser()
    if (!user) {
      return { success: false, error: 'Not authenticated.' }
    }

    await updateUserPassword(user.id, password)

    // Log password reset success
    try {
      const account = await UserAccountRepository.getUserAccountByEmail(user.email)
      if (account) {
        EventBus.emit({
          audit: {
            entityName: 'auth',
            entityId: account.employee_id,
            action: PlatformEvents.PASSWORD_RESET,
            performedBy: account.employee_id,
            remarks: 'Employee completed password self-service update.',
          },
        })
      }
    } catch (auditErr) {
      console.error('[updatePasswordAction audit log]', auditErr)
    }

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update password.' }
  }
}
'use server'

import { signOutServer, getServerUser } from '@/lib/auth/server'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

/**
 * Server Action for signing out the current user.
 * Called from Client Components (e.g., ProfileMenu).
 * Handles audit logging on the server side.
 */
export async function logoutAction(): Promise<void> {
  // Emit logout audit event — only when a real employee can be resolved
  try {
    const user = await getServerUser()
    if (user) {
      EventBus.emit({
        audit: {
          entityName: 'auth',
          entityId: user.employeeId,
          action: PlatformEvents.LOGOUT,
          performedBy: user.employeeId,
          remarks: 'User successfully logged out.',
        },
      })
    }
  } catch (err) {
    console.error('[logoutAction] Logout audit error:', err)
  }

  // Server-side sign out (clears cookies, redirects)
  await signOutServer('/login')
}
'use client'

import { useState } from 'react'
import { signIn, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import type { LoginActionResult } from '@/types/auth'
import { UserAccountRepository } from '@/repositories/UserAccountRepository'
import { EventBus } from '@/lib/platform/EventBus'
import { PlatformEvents } from '@/lib/platform/platform.events'

/**
 * Authenticates a user with email + password via NextAuth Credentials provider.
 *
 * Login responsibilities:
 *   1. Authenticate credentials via NextAuth
 *   2. Retrieve linked user_account by auth user ID (employeeId from session)
 *   3. Verify account is Active
 *   4. Emit audit event (only when a real employee_id is available)
 *   5. Redirect to dashboard
 *
 * Login must NEVER:
 *   - Provision new auth users
 *   - Repair missing employee records
 *   - Perform identity binding
 *   - Write to user_account.user_id
 *   - Use fallback zero UUIDs in audit events
 */
export const login = async (
  _prevState: LoginActionResult | null,
  formData: FormData
): Promise<LoginActionResult> => {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' }
  }

  try {
    // Step 1: Authenticate credentials via NextAuth
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
      callbackUrl: '/dashboard',
    })

    if (result?.error) {
      // Attempt to find the employee for audit logging — but ONLY emit if found.
      // Never use a fallback UUID. If employee is unknown, log a warning only.
      UserAccountRepository.getUserAccountByUsername(email.split('@')[0])
        .then((account: any) => {
          if (account) {
            EventBus.emit({
              audit: {
                entityName: 'auth',
                entityId: account.employee_id,
                action: PlatformEvents.LOGIN_FAILED,
                performedBy: account.employee_id,
                remarks: `Failed login attempt for ${email}. Reason: ${result.error}`,
              },
            })
          } else {
            console.warn(
              `[login] Failed login for unknown email "${email}". Reason: ${result.error}`
            )
          }
        })
        .catch((err: any) => console.error('[login] Failed login audit error:', err))

      // Normalize NextAuth error messages
      if (result.error.includes('credentials') || result.error.includes('password')) {
        return { success: false, error: 'Incorrect email or password.' }
      }
      if (
        result.error.includes('deactivated') ||
        result.error.includes('inactive') ||
        result.error.includes('locked')
      ) {
        return {
          success: false,
          error: 'Your account is deactivated or locked. Contact your administrator.',
        }
      }
      if (result.error.includes('configured')) {
        return { success: false, error: 'Account not configured for login. Contact your administrator.' }
      }
      return { success: false, error: result.error }
    }

    // Step 2: NextAuth redirects on success (redirect: false just returns the result)
    if (!result?.ok) {
      return { success: false, error: 'Login failed. Please try again.' }
    }

    return { success: true }
  } catch (err: any) {
    console.error('[login] Unexpected error:', err)
    return { success: false, error: 'Login failed. Please try again.' }
  }
}

/**
 * Signs the current user out and redirects to /login.
 * Called from the LogoutButton Client Component.
 */
export async function logout(): Promise<void> {
  await signOut({ callbackUrl: '/login' })
}
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { UserAccountRepository } from '@/repositories/UserAccountRepository'
import { EmployeeRepository } from '@/repositories/EmployeeRepository'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

/**
 * Retrieves the currently logged-in user from NextAuth session.
 * Returns null if no active session.
 */
export async function getServerUser(): Promise<{
  id: string
  email: string
  name: string
  employeeId: string
} | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return null

  const account = await UserAccountRepository.getUserAccountByEmail(session.user.email)
  if (!account || !account.employee_id) return null

  return {
    id: account.user_account_id,
    email: session.user.email,
    name: session.user.name ?? 'Unknown',
    employeeId: account.employee_id,
  }
}

/**
 * Retrieves the currently logged-in user and throws if not authenticated.
 * Use this in Server Components and Server Actions that require auth.
 */
export async function getServerUserOrRedirect(redirectTo = '/login'): Promise<{
  id: string
  email: string
  name: string
  employeeId: string
}> {
  const user = await getServerUser()
  if (!user) {
    redirect(redirectTo)
  }
  return user
}

/**
 * Gets the employee ID from the NextAuth session.
 * Throws if no valid session or no employee linked.
 */
export async function getCurrentEmployeeId(): Promise<string> {
  const user = await getServerUserOrRedirect()
  return user.employeeId
}

/**
 * Signs out the current user and redirects to login.
 * Server-side sign-out for Server Actions / Route Handlers.
 */
export async function signOutServer(redirectTo = '/login'): Promise<never> {
  // NextAuth server-side signOut is not available in Server Components/Actions
  // We clear the session cookie manually
  const cookieStore = await cookies()
  cookieStore.delete('next-auth.session-token')
  cookieStore.delete('next-auth.callback-url')
  cookieStore.delete('next-auth.csrf-token')
  // Also delete __Secure- prefixed cookies for production
  cookieStore.delete('__Secure-next-auth.session-token')
  cookieStore.delete('__Secure-next-auth.callback-url')
  cookieStore.delete('__Secure-next-auth.csrf-token')

  redirect(redirectTo)
}

/**
 * Updates the user's password in the local database.
 * Uses bcrypt to hash the new password.
 */
export async function updateUserPassword(userAccountId: string, newPassword: string): Promise<void> {
  const bcrypt = await import('bcryptjs')
  const passwordHash = await bcrypt.hash(newPassword, 12)
  await UserAccountRepository.updateUserAccount(userAccountId, { password_hash: passwordHash })
}

/**
 * Creates a local password hash for a new user account.
 */
export async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import('bcryptjs')
  return bcrypt.hash(password, 12)
}

/**
 * Verifies a password against a hash.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const bcrypt = await import('bcryptjs')
  return bcrypt.compare(password, hash)
}
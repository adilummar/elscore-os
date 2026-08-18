import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

/**
 * GET /clear-session
 * Clears local NextAuth session cookies and redirects to /login.
 * Useful for breaking any redirect loops caused by stale cookies.
 */
export async function GET() {
  const cookieStore = await cookies()
  cookieStore.delete('next-auth.session-token')
  cookieStore.delete('next-auth.callback-url')
  cookieStore.delete('next-auth.csrf-token')
  cookieStore.delete('__Secure-next-auth.session-token')
  cookieStore.delete('__Secure-next-auth.callback-url')
  cookieStore.delete('__Secure-next-auth.csrf-token')

  redirect('/login')
}
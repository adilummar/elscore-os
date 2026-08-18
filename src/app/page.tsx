import { redirect } from 'next/navigation'

/**
 * Root route — middleware handles auth-aware redirection.
 * This fallback redirect ensures unauthenticated users always land on /login.
 */
export default function RootPage() {
  redirect('/login')
}

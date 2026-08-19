/**
 * Supabase browser client — REMOVED.
 * This project no longer uses Supabase. Authentication is handled by NextAuth.
 *
 * This stub exists to prevent build failures from missed imports.
 */

export function createClient() {
  throw new Error(
    '[Supabase removed] Browser createClient() is no longer available. ' +
    'Use NextAuth session hooks (useSession) for client-side auth.'
  )
}

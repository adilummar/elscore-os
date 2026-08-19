/** Authenticated user passed down from Server Components (NextAuth-based) */
export type AuthUser = {
  id: string
  email?: string | null
  created_at?: string
  user_metadata?: Record<string, any>
}

/** Shape returned by login Server Action */
export type LoginActionResult =
  | { success: true }
  | { success: false; error: string }

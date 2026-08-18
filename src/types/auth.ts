import type { User } from '@supabase/supabase-js'

/** Authenticated user passed down from Server Components */
export type AuthUser = Pick<User, 'id' | 'email' | 'created_at' | 'user_metadata'>

/** Shape returned by login Server Action */
export type LoginActionResult =
  | { success: true }
  | { success: false; error: string }

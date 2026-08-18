import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database.types'
import type { User } from '@supabase/supabase-js'

/**
 * Supabase client for use in Server Components, Server Actions, and Route Handlers.
 * Reads/writes cookies to maintain the user session on the server.
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // setAll called from a Server Component — safe to ignore.
            // The middleware will handle session refreshing.
          }
        },
      },
    }
  )
}

/**
 * Verifies that the current request has a valid authenticated session.
 * Throws an Error if the user is unauthenticated.
 */
export async function verifyAuth(): Promise<User> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error('Unauthorized access. Please log in.')
  }

  return user
}

import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Administrative Supabase client that bypasses Row-Level Security.
 * For use strictly inside backend-validated Server Actions/Services.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

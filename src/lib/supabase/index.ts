/**
 * Re-exports Supabase client factories for convenience.
 * 
 * Usage:
 *   Client Component  →  import { createClient } from '@/lib/supabase/client'
 *   Server Component  →  import { createClient } from '@/lib/supabase/server'
 */

export { createClient as createBrowserSupabaseClient } from './client'
export { createClient as createServerSupabaseClient } from './server'

/**
 * Supabase server client — REMOVED.
 * This project no longer uses Supabase. All database access goes through Prisma.
 * Authentication is handled by NextAuth. File storage uses Cloudflare R2.
 *
 * This stub file exists only to prevent import errors if any file was missed during migration.
 * If you see this being imported somewhere, that file should be updated to use NextAuth/Prisma/R2.
 */

export async function createClient() {
  throw new Error(
    '[Supabase removed] createClient() is no longer available. ' +
    'Use NextAuth for authentication and Prisma for data access.'
  )
}

export async function verifyAuth() {
  throw new Error(
    '[Supabase removed] verifyAuth() is no longer available. ' +
    'Use getCurrentEmployeeId() from @/lib/auth/permissions instead.'
  )
}

export function createAdminClient() {
  throw new Error(
    '[Supabase removed] createAdminClient() is no longer available. ' +
    'Use Prisma client from @/lib/db/prisma instead.'
  )
}

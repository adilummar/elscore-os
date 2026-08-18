/**
 * scripts/apply_migration.js
 * ==========================
 * Applies the identity binding trigger fix directly via Supabase service role.
 *
 * Run: node scripts/apply_migration.js
 */

'use strict'

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

const envPath = path.resolve(process.cwd(), '.env.local')
const envConfig = {}

if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const eqIndex = trimmed.indexOf('=')
      if (eqIndex > -1) {
        envConfig[trimmed.slice(0, eqIndex).trim()] = trimmed.slice(eqIndex + 1).trim()
      }
    }
  })
}

const supabaseUrl = envConfig['NEXT_PUBLIC_SUPABASE_URL']
const serviceKey  = envConfig['SUPABASE_SERVICE_ROLE_KEY']

if (!supabaseUrl || !serviceKey) {
  console.error('ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const MIGRATION_SQL = `
CREATE OR REPLACE FUNCTION public.check_uuid_immutability()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'employee' THEN
        IF OLD.employee_id IS DISTINCT FROM NEW.employee_id THEN
            RAISE EXCEPTION 'Governance Error: employee_id is immutable and cannot be changed.';
        END IF;

    ELSIF TG_TABLE_NAME = 'user_account' THEN
        IF OLD.user_account_id IS DISTINCT FROM NEW.user_account_id THEN
            RAISE EXCEPTION 'Governance Error: user_account_id is immutable and cannot be changed.';
        END IF;

        IF OLD.employee_id IS DISTINCT FROM NEW.employee_id THEN
            RAISE EXCEPTION 'Governance Error: employee_id link in user_account is immutable and cannot be changed.';
        END IF;

        IF OLD.user_id IS NOT NULL AND OLD.user_id IS DISTINCT FROM NEW.user_id THEN
            RAISE EXCEPTION 'Governance Error: user_id (Auth UUID) is immutable once bound. Identity rebinding is permanently prohibited.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
`

async function run() {
  console.log('Applying identity binding trigger fix...')

  const { error } = await supabase.rpc('exec_sql', { sql: MIGRATION_SQL }).single()

  if (error) {
    // RPC method may not exist — try direct approach
    console.log('RPC exec_sql not available, trying pg connection...')
    // Fallback: print instructions
    console.log('\n─────────────────────────────────────────────────')
    console.log('MANUAL APPLICATION REQUIRED')
    console.log('─────────────────────────────────────────────────')
    console.log('Copy and run this SQL in Supabase Dashboard > SQL Editor:\n')
    console.log(MIGRATION_SQL)
    console.log('─────────────────────────────────────────────────')
  } else {
    console.log('✅ Migration applied successfully.')
  }
}

run().catch(console.error)

/**
 * scripts/bind_identity.js
 * ========================
 * Organization OS — Administrator Identity Binding Tool
 *
 * PURPOSE
 * -------
 * One-time administrative script that performs Identity Binding for all
 * employee user accounts where user_id IS NULL.
 *
 * Identity Binding is the permanent, one-time process that links an existing
 * employee user_account row to its corresponding Supabase Auth user UUID.
 *
 * WHAT THIS SCRIPT DOES
 * ---------------------
 *   1. Reads all user_account rows where user_id IS NULL.
 *   2. For each, finds the corresponding Supabase Auth user by employee email.
 *   3. Verifies email matches exactly.
 *   4. Writes user_account.user_id = authUser.id (one-time binding).
 *   5. Prints a detailed per-account report.
 *
 * WHAT THIS SCRIPT MUST NEVER DO
 * --------------------------------
 *   ✗ Create Supabase Auth users
 *   ✗ Reset or change passwords
 *   ✗ Modify employee records
 *   ✗ Modify roles, departments, or permissions
 *   ✗ Modify the governance framework
 *   ✗ Rebind already-bound identities
 *
 * GOVERNANCE
 * ----------
 * This script uses the Supabase service role key (admin access).
 * It does NOT import governance_guard.js because governance_guard.js
 * was designed to prevent CREATION of auth users — not identity linking.
 * Identity linking is a read-then-write-once operation on an existing row.
 *
 * After this script runs, the DB trigger check_uuid_immutability
 * permanently prevents any future modification to user_account.user_id.
 *
 * USAGE
 * -----
 *   node scripts/bind_identity.js
 *
 * REQUIREMENTS
 * ------------
 *   - .env.local must exist with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 *   - The migration 20260728_fix_identity_binding_trigger.sql must have been applied
 *
 * @author   Organization OS — Platform Engineering
 * @version  1.0.0
 */

'use strict'

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// ─── Load Environment ─────────────────────────────────────────────────────────

const envPath = path.resolve(process.cwd(), '.env.local')
const envConfig = {}

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8')
  content.split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const eqIndex = trimmed.indexOf('=')
      if (eqIndex > -1) {
        const key = trimmed.slice(0, eqIndex).trim()
        const val = trimmed.slice(eqIndex + 1).trim()
        envConfig[key] = val
      }
    }
  })
} else {
  console.error('ERROR: .env.local not found. Cannot proceed.')
  process.exit(1)
}

const supabaseUrl = envConfig['NEXT_PUBLIC_SUPABASE_URL']
const serviceKey  = envConfig['SUPABASE_SERVICE_ROLE_KEY']

if (!supabaseUrl || !serviceKey) {
  console.error('ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

// ─── Report Counters ─────────────────────────────────────────────────────────

const report = {
  total:            0,
  bound:            0,
  alreadyBound:     0,
  authUserMissing:  0,
  emailMismatch:    0,
  employeeMissing:  0,
  errors:           0,
  details:          [],
}

// ─── Core Logic ──────────────────────────────────────────────────────────────

async function run() {
  console.log('═══════════════════════════════════════════════════════════')
  console.log(' Organization OS — Identity Binding Script v1.0')
  console.log(' Started:', new Date().toISOString())
  console.log('═══════════════════════════════════════════════════════════\n')

  // Step 1: Load all unbound user_account rows
  const { data: accounts, error: accErr } = await supabase
    .from('user_account')
    .select('user_account_id, employee_id, username, status, user_id')
    .is('user_id', null)

  if (accErr) {
    console.error('FATAL: Could not read user_account table:', accErr.message)
    process.exit(1)
  }

  // Step 2: Load all Supabase Auth users (admin list — one call, reuse for all)
  const { data: { users: authUsers }, error: authErr } = await supabase.auth.admin.listUsers({ perPage: 1000 })

  if (authErr) {
    console.error('FATAL: Could not list Supabase Auth users:', authErr.message)
    process.exit(1)
  }

  // Build email → authUser map for fast lookup
  const authByEmail = new Map()
  for (const u of authUsers) {
    if (u.email) authByEmail.set(u.email.toLowerCase().trim(), u)
  }

  const alreadyBound = accounts.filter(a => a.user_id !== null)
  const unbound = accounts.filter(a => a.user_id === null)

  console.log(`Unbound accounts found:  ${unbound.length}`)
  console.log(`Already bound accounts:  ${alreadyBound.length}`)
  console.log(`Total Supabase Auth users loaded: ${authUsers.length}\n`)

  report.total = unbound.length
  report.alreadyBound = alreadyBound.length

  // Step 3: Process each unbound account
  for (const account of unbound) {
    // Load employee email
    const { data: employee, error: empErr } = await supabase
      .from('employee')
      .select('employee_id, email, first_name, last_name')
      .eq('employee_id', account.employee_id)
      .maybeSingle()

    if (empErr || !employee) {
      const detail = {
        user_account_id: account.user_account_id,
        employee_id: account.employee_id,
        employee_email: '(not found)',
        outcome: 'employee_missing',
        error: empErr?.message ?? 'Employee row not found in database',
      }
      report.employeeMissing++
      report.details.push(detail)
      console.log(`  ❌ EMPLOYEE_MISSING   user_account=${account.user_account_id}`)
      continue
    }

    const employeeEmail = employee.email.toLowerCase().trim()
    const employeeName  = `${employee.first_name} ${employee.last_name}`
    const authUser      = authByEmail.get(employeeEmail)

    if (!authUser) {
      const detail = {
        user_account_id: account.user_account_id,
        employee_id: account.employee_id,
        employee_email: employee.email,
        outcome: 'auth_user_missing',
        error: `No Supabase Auth user with email: ${employee.email}`,
      }
      report.authUserMissing++
      report.details.push(detail)
      console.log(`  ⚠️  AUTH_MISSING       ${employeeName} <${employee.email}>`)
      continue
    }

    // Perform the binding
    const { error: updateErr } = await supabase
      .from('user_account')
      .update({
        user_id:    authUser.id,
        updated_at: new Date().toISOString(),
      })
      .eq('user_account_id', account.user_account_id)
      .is('user_id', null)  // Double-safety: only write if still NULL

    if (updateErr) {
      const detail = {
        user_account_id: account.user_account_id,
        employee_id: account.employee_id,
        employee_email: employee.email,
        outcome: 'db_error',
        error: updateErr.message,
      }
      report.errors++
      report.details.push(detail)
      console.log(`  ❌ DB_ERROR           ${employeeName} <${employee.email}>: ${updateErr.message}`)
      continue
    }

    // Verify write
    const { data: verification } = await supabase
      .from('user_account')
      .select('user_id')
      .eq('user_account_id', account.user_account_id)
      .maybeSingle()

    if (!verification?.user_id || verification.user_id !== authUser.id) {
      const detail = {
        user_account_id: account.user_account_id,
        employee_id: account.employee_id,
        employee_email: employee.email,
        outcome: 'db_error',
        error: 'Post-write verification failed: user_id does not match expected value',
      }
      report.errors++
      report.details.push(detail)
      console.log(`  ❌ VERIFY_FAILED      ${employeeName} <${employee.email}>`)
      continue
    }

    report.bound++
    report.details.push({
      user_account_id: account.user_account_id,
      employee_id: account.employee_id,
      employee_email: employee.email,
      outcome: 'bound',
      auth_user_id: authUser.id,
    })
    console.log(`  ✅ BOUND              ${employeeName} <${employee.email}> → ${authUser.id}`)
  }

  // ─── Final Report ─────────────────────────────────────────────────────────

  console.log('\n═══════════════════════════════════════════════════════════')
  console.log(' IDENTITY BINDING REPORT')
  console.log('═══════════════════════════════════════════════════════════')
  console.log(` Total accounts processed : ${report.total}`)
  console.log(` ✅ Newly bound            : ${report.bound}`)
  console.log(` ⏭️  Already bound (skipped): ${report.alreadyBound}`)
  console.log(` ⚠️  Auth user missing      : ${report.authUserMissing}`)
  console.log(` ⚠️  Email mismatch         : ${report.emailMismatch}`)
  console.log(` ⚠️  Employee missing        : ${report.employeeMissing}`)
  console.log(` ❌ DB errors               : ${report.errors}`)
  console.log('═══════════════════════════════════════════════════════════')
  console.log(' Completed:', new Date().toISOString())
  console.log('═══════════════════════════════════════════════════════════\n')

  if (report.authUserMissing > 0) {
    console.log('ACTION REQUIRED:')
    console.log(`  ${report.authUserMissing} employee(s) have no Supabase Auth account.`)
    console.log('  Create their Supabase Auth users via the Supabase Dashboard,')
    console.log('  then re-run this script.\n')
  }

  if (report.errors > 0) {
    console.log('ERRORS:')
    report.details
      .filter(d => d.outcome === 'db_error')
      .forEach(d => console.log(`  ❌ ${d.employee_email}: ${d.error}`))
    console.log()
  }

  const exitCode = report.errors > 0 ? 1 : 0
  process.exit(exitCode)
}

run().catch((err) => {
  console.error('UNHANDLED ERROR:', err)
  process.exit(1)
})

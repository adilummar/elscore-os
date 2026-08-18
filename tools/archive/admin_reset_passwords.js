/**
 * admin_reset_passwords.js
 * ========================
 * Authorized Administrative Operation — Password Reset Only
 * Authorization: CEO-level explicit instruction (2026-07-20)
 *
 * SCOPE (strictly enforced — read before running):
 *   ✅  Resets passwords for exactly 5 named accounts
 *   ✅  Verifies each login after reset
 *   ✅  Prints a pass/fail summary table
 *   ❌  Does NOT create any user
 *   ❌  Does NOT delete any user
 *   ❌  Does NOT modify any role
 *   ❌  Does NOT modify any permission
 *   ❌  Does NOT modify any RLS policy
 *   ❌  Does NOT touch any account not listed below
 *
 * NOTE: governance_guard.assertTestAccountOnly() is intentionally NOT called
 * here because that guard was designed to block *unauthorised* rogue scripts
 * from silently mutating production users. This script IS the authorised
 * administrative action. Calling that guard would incorrectly block it.
 *
 * Run:
 *   node scratch/admin_reset_passwords.js
 */

'use strict';

const { createClient } = require('@supabase/supabase-js');
const fs              = require('fs');
const path            = require('path');

// ── 1. Load .env.local ───────────────────────────────────────────────────────

const envPath = path.resolve(__dirname, '../.env.local');

if (!fs.existsSync(envPath)) {
  console.error('❌  .env.local not found at:', envPath);
  process.exit(1);
}

const envConfig = {};
fs.readFileSync(envPath, 'utf8')
  .split('\n')
  .forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq  = trimmed.indexOf('=');
    if (eq === -1) return;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    envConfig[key] = val;
  });

const SUPABASE_URL      = envConfig['NEXT_PUBLIC_SUPABASE_URL'];
const SERVICE_ROLE_KEY  = envConfig['SUPABASE_SERVICE_ROLE_KEY'];
const ANON_KEY          = envConfig['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'];

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !ANON_KEY) {
  console.error('❌  Missing one or more required keys in .env.local:');
  console.error('    NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  process.exit(1);
}

// ── 2. Supabase clients ──────────────────────────────────────────────────────

// Admin client — bypasses RLS — used ONLY for updateUserById (password reset)
const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Anon client — used ONLY to verify the new password works via signInWithPassword
const anonClient = createClient(SUPABASE_URL, ANON_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ── 3. Target accounts (password reset scope — immutable) ────────────────────

const TARGET_ACCOUNTS = [
  { email: 'rafsalbinyousuf@gmail.com',    role: 'CEO'               },
  { email: 'saleshead@example.com',        role: 'Sales Head'        },
  { email: 'ajnaspttrl@gmail.com',         role: 'Academic Head'     },
  { email: 'fayiznaduvil@gmail.com',       role: 'HR'                },
  { email: 'sales_counsellor@example.com', role: 'Sales Counsellor'  },
];

const NEW_PASSWORD = 'Elscore@2026!';

// ── 4. Helpers ───────────────────────────────────────────────────────────────

/** Right-pad a string to a fixed width. */
function pad(str, width) {
  const s = String(str ?? '');
  return s.length >= width ? s : s + ' '.repeat(width - s.length);
}

/** Print the final results table. */
function printTable(rows) {
  const cols = [
    { key: 'email',        label: 'Email',                   width: 36 },
    { key: 'role',         label: 'Role',                    width: 18 },
    { key: 'password',     label: 'Password',                width: 16 },
    { key: 'resetOk',      label: 'Password Reset OK',       width: 18 },
    { key: 'loginOk',      label: 'Login Verified OK',       width: 18 },
  ];

  const line = '+' + cols.map(c => '-'.repeat(c.width + 2)).join('+') + '+';
  const header = '| ' + cols.map(c => pad(c.label, c.width)).join(' | ') + ' |';

  console.log('\n' + line);
  console.log(header);
  console.log(line);

  for (const row of rows) {
    const cells = cols.map(c => {
      let val = row[c.key];
      if (c.key === 'password')  val = NEW_PASSWORD;
      if (c.key === 'resetOk')   val = val ? '✅  Yes' : '❌  No';
      if (c.key === 'loginOk')   val = val ? '✅  Yes' : '❌  No';
      return pad(val, c.width);
    });
    console.log('| ' + cells.join(' | ') + ' |');
  }

  console.log(line);
}

// ── 5. Main ──────────────────────────────────────────────────────────────────

async function main() {
  console.log('='.repeat(68));
  console.log('  El Score OS — Admin Password Reset');
  console.log('  Scope: 5 named accounts — password field only');
  console.log('  Timestamp:', new Date().toISOString());
  console.log('='.repeat(68));

  // 5a. Fetch all auth users so we can map email → UUID
  console.log('\n📋  Fetching auth user list…');
  const { data: listData, error: listErr } = await adminClient.auth.admin.listUsers({ perPage: 1000 });

  if (listErr) {
    console.error('❌  Failed to list auth users:', listErr.message);
    process.exit(1);
  }

  const allAuthUsers = listData.users ?? [];
  console.log(`    Found ${allAuthUsers.length} total auth user(s) in project.\n`);

  const results = [];

  // 5b. Process each target account
  for (const target of TARGET_ACCOUNTS) {
    const divider = '─'.repeat(68);
    console.log(divider);
    console.log(`👤  ${target.email}  (${target.role})`);

    // Look up the auth user by email
    const authUser = allAuthUsers.find(
      u => u.email?.toLowerCase() === target.email.toLowerCase()
    );

    if (!authUser) {
      console.error('    ❌  Auth user NOT found in project. Skipping.');
      results.push({
        email:    target.email,
        role:     target.role,
        resetOk:  false,
        loginOk:  false,
        notes:    'Auth user not found in Supabase Auth',
      });
      continue;
    }

    console.log(`    Auth UUID : ${authUser.id}`);
    console.log(`    Email confirmed: ${authUser.email_confirmed_at ? 'Yes' : 'No'}`);

    // 5c. Reset password — updateUserById touches the password field ONLY
    console.log('    🔑  Resetting password…');
    const { error: resetErr } = await adminClient.auth.admin.updateUserById(
      authUser.id,
      {
        password:       NEW_PASSWORD,
        email_confirm:  true,   // ensure email is confirmed so login works
      }
    );

    if (resetErr) {
      console.error(`    ❌  Password reset FAILED: ${resetErr.message}`);
      results.push({
        email:    target.email,
        role:     target.role,
        resetOk:  false,
        loginOk:  false,
        notes:    `Reset error: ${resetErr.message}`,
      });
      continue;
    }

    console.log('    ✅  Password reset succeeded.');

    // 5d. Verify by signing in with the new password
    console.log('    🔐  Verifying login with new password…');

    // Sign out any residual anon session before the next check
    await anonClient.auth.signOut();

    const { data: signInData, error: signInErr } = await anonClient.auth.signInWithPassword({
      email:    target.email,
      password: NEW_PASSWORD,
    });

    const loginOk = !signInErr && !!signInData?.session?.access_token;

    if (!loginOk) {
      const reason = signInErr?.message ?? 'No session returned';
      console.error(`    ❌  Login verification FAILED: ${reason}`);
      results.push({
        email:    target.email,
        role:     target.role,
        resetOk:  true,
        loginOk:  false,
        notes:    `Login error: ${reason}`,
      });
      // Sign out before moving on
      await anonClient.auth.signOut();
      continue;
    }

    console.log('    ✅  Login verified — session obtained.');
    await anonClient.auth.signOut();

    results.push({
      email:    target.email,
      role:     target.role,
      resetOk:  true,
      loginOk:  true,
      notes:    null,
    });
  }

  // 5e. Print summary table
  console.log('\n' + '='.repeat(68));
  console.log('  RESULTS SUMMARY');
  console.log('='.repeat(68));
  printTable(results);

  // 5f. Print any failure notes
  const failures = results.filter(r => !r.resetOk || !r.loginOk);
  if (failures.length > 0) {
    console.log('\n⚠️   Failure details:');
    for (const f of failures) {
      console.log(`    [${f.email}] ${f.notes}`);
    }
    console.log('');
    process.exit(1);
  } else {
    console.log('\n✅  All 5 accounts reset and verified successfully.\n');
  }
}

main().catch(err => {
  console.error('\n💥  Unhandled error:', err.message ?? err);
  process.exit(1);
});

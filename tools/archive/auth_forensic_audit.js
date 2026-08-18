/**
 * AUTH FORENSIC AUDIT
 * Read-only. No modifications.
 * Queries live Supabase Auth + database tables and cross-references them.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const envPath = path.resolve('.env.local');
const envConfig = {};
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const parts = trimmed.split('=');
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      envConfig[key] = val;
    }
  });
}

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = envConfig.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

function sep(title) {
  console.log('\n' + '='.repeat(70));
  console.log(' ' + title);
  console.log('='.repeat(70));
}

function fmt(val) {
  if (val === null || val === undefined) return '(null)';
  return String(val);
}

async function run() {
  // =========================================================================
  // STEP 1: Retrieve all Supabase Auth users
  // =========================================================================
  sep('STEP 1 — SUPABASE AUTH USERS');

  const { data: authData, error: authErr } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (authErr) {
    console.error('FATAL: Could not list Auth users:', authErr.message);
    process.exit(1);
  }
  const authUsers = authData.users || [];
  console.log(`Total Supabase Auth accounts found: ${authUsers.length}\n`);

  for (const u of authUsers) {
    console.log(`AUTH USER:`);
    console.log(`  Email            : ${fmt(u.email)}`);
    console.log(`  Auth User ID     : ${fmt(u.id)}`);
    console.log(`  Email Confirmed  : ${u.email_confirmed_at ? 'YES (' + u.email_confirmed_at + ')' : 'NO'}`);
    console.log(`  Last Login       : ${fmt(u.last_sign_in_at)}`);
    console.log(`  Created At       : ${fmt(u.created_at)}`);
    console.log(`  Banned/Disabled  : ${u.banned_until ? 'BANNED until ' + u.banned_until : (u.is_anonymous ? 'ANONYMOUS' : 'Active')}`);
    console.log(`  Phone            : ${fmt(u.phone)}`);
    console.log('  ---');
  }

  // =========================================================================
  // STEP 2: Load DB tables
  // =========================================================================
  sep('STEP 2 — DATABASE CROSS-CHECK');

  const { data: employees, error: empErr } = await supabase
    .from('employee')
    .select('employee_id, first_name, last_name, email, employee_no, status');
  if (empErr) { console.error('ERROR fetching employees:', empErr.message); }

  const { data: userAccounts, error: uaErr } = await supabase
    .from('user_account')
    .select('user_account_id, employee_id, username, user_id, status');
  if (uaErr) { console.error('ERROR fetching user_accounts:', uaErr.message); }

  const { data: empRoles, error: erErr } = await supabase
    .from('employee_role')
    .select('employee_id, role_id, is_primary');
  if (erErr) { console.error('ERROR fetching employee_roles:', erErr.message); }

  const { data: roles, error: rolesErr } = await supabase
    .from('role')
    .select('role_id, name, status');
  if (rolesErr) { console.error('ERROR fetching roles:', rolesErr.message); }

  const { data: assignments, error: asgnErr } = await supabase
    .from('employment_assignment')
    .select('employee_id, department_id, designation_id, is_active');
  if (asgnErr) { console.error('ERROR fetching employment_assignments:', asgnErr.message); }

  const empList = employees || [];
  const uaList = userAccounts || [];
  const erList = empRoles || [];
  const roleList = roles || [];
  const asgList = assignments || [];

  console.log(`\nEmployees in DB           : ${empList.length}`);
  console.log(`User Accounts in DB       : ${uaList.length}`);
  console.log(`Employee Role mappings    : ${erList.length}`);
  console.log(`Roles defined             : ${roleList.length}`);
  console.log(`Employment Assignments    : ${asgList.length}`);

  // =========================================================================
  // STEP 2 continued: Full cross-reference per Auth user
  // =========================================================================
  sep('STEP 2 — AUTH → EMPLOYEE → USER_ACCOUNT CROSS REFERENCE');

  for (const authUser of authUsers) {
    const emp = empList.find(e => e.email?.toLowerCase() === authUser.email?.toLowerCase());
    const ua = uaList.find(u => u.user_id === authUser.id);
    const uaByEmp = emp ? uaList.find(u => u.employee_id === emp.employee_id) : null;

    const empRoleEntries = emp ? erList.filter(er => er.employee_id === emp.employee_id) : [];
    const empRoleNames = empRoleEntries.map(er => {
      const r = roleList.find(ro => ro.role_id === er.role_id);
      return r ? `${r.name}${er.is_primary ? ' (Primary)' : ''}` : `Unknown(${er.role_id})`;
    });

    const empAssign = emp ? asgList.find(a => a.employee_id === emp.employee_id && a.is_active) : null;

    console.log(`\n[${authUser.email}]`);
    console.log(`  Auth User ID      : ${authUser.id}`);
    console.log(`  Employee Found    : ${emp ? 'YES' : 'NO — MISSING IN employee TABLE'}`);
    if (emp) {
      console.log(`  Employee Name     : ${emp.first_name} ${emp.last_name}`);
      console.log(`  Employee ID       : ${emp.employee_id}`);
      console.log(`  Employee No       : ${emp.employee_no}`);
      console.log(`  Employee Status   : ${emp.status}`);
      console.log(`  Roles             : ${empRoleNames.length > 0 ? empRoleNames.join(', ') : '(none assigned)'}`);
      console.log(`  Active Assignment : ${empAssign ? `YES (dept=${empAssign.department_id}, desg=${empAssign.designation_id})` : 'NO active employment_assignment'}`);
    }

    // user_account lookup: prefer by user_id match first, then by employee_id
    const effectiveUA = ua || uaByEmp;
    console.log(`  User Account      : ${effectiveUA ? 'YES' : 'NO — MISSING IN user_account TABLE'}`);
    if (effectiveUA) {
      console.log(`  User Account ID   : ${effectiveUA.user_account_id}`);
      console.log(`  Username          : ${effectiveUA.username}`);
      console.log(`  UA Status         : ${effectiveUA.status}`);
      console.log(`  UA.user_id        : ${fmt(effectiveUA.user_id)}`);
      if (effectiveUA.user_id !== authUser.id) {
        console.log(`  ⚠ MISMATCH: user_account.user_id (${effectiveUA.user_id}) ≠ Auth ID (${authUser.id})`);
      } else {
        console.log(`  ✓ user_id MATCHES Auth ID`);
      }
    }
  }

  // =========================================================================
  // STEP 2: Employee table entries WITHOUT any Auth user
  // =========================================================================
  sep('STEP 2 — EMPLOYEES WITH NO MATCHING AUTH ACCOUNT');

  const authEmails = authUsers.map(u => u.email?.toLowerCase());
  const unmatched = empList.filter(e => !authEmails.includes(e.email?.toLowerCase()));
  if (unmatched.length === 0) {
    console.log('None — all employees have a matching Supabase Auth account.');
  } else {
    for (const e of unmatched) {
      console.log(`  ORPHANED EMPLOYEE: ${e.first_name} ${e.last_name} (${e.email}) [Status: ${e.status}]`);
    }
  }

  // =========================================================================
  // STEP 3: Password history
  // =========================================================================
  sep('STEP 3 — PASSWORD CHANGE HISTORY');

  console.log(`
Supabase Auth does NOT expose password history, password change timestamps,
or the identity of which API call changed a password.

Password hashes are stored one-way (bcrypt) and are NEVER returned by the API.

Therefore, for EVERY account:

  Password history is not available.
  Current passwords are UNKNOWN.
  The current passwords cannot be recovered because password hashes are one-way.

What IS known from code inspection (NOT from Auth API evidence):

  - scratch/reset_ceo_password.js contains code to set 'rafsalbinyousuf@gmail.com'
    password to 'CEOpassword123!' — but GOVERNANCE GUARD blocks this script
    from running because that email is in the PRODUCTION_EMAILS list.
    Whether this script was ever actually executed cannot be determined from
    Supabase Auth API alone.

  - scratch/provision_missing_users.js contains code to set new test accounts
    to 'TempPassword123!' — this only applies to test accounts (those with
    'test' or 'lifecycle_audit' in their email).

  CONCLUSION: Current passwords for all accounts are UNKNOWN.
  `);

  // =========================================================================
  // STEP 4: Login readiness per account
  // =========================================================================
  sep('STEP 4 — LOGIN READINESS');

  for (const authUser of authUsers) {
    const emp = empList.find(e => e.email?.toLowerCase() === authUser.email?.toLowerCase());
    const ua = uaList.find(u => u.user_id === authUser.id) ||
               (emp ? uaList.find(u => u.employee_id === emp.employee_id) : null);

    const issues = [];

    if (!authUser.email_confirmed_at) issues.push('Email NOT confirmed');
    if (authUser.banned_until) issues.push(`BANNED until ${authUser.banned_until}`);
    if (!emp) issues.push('No matching employee record');
    if (emp && emp.status === 'Archived') issues.push('Employee is Archived');
    if (!ua) issues.push('No user_account record');
    if (ua && ua.status !== 'Active') issues.push(`user_account status is "${ua.status}"`);
    if (ua && ua.user_id !== authUser.id) issues.push('user_account.user_id ≠ Auth ID (broken link)');

    const status = issues.length === 0 ? '✓ SHOULD WORK' : '✗ BLOCKED — ' + issues.join('; ');
    console.log(`  ${authUser.email.padEnd(40)} : ${status}`);
  }

  // =========================================================================
  // STEP 5: Required accounts checklist
  // =========================================================================
  sep('STEP 5 — REQUIRED ACCOUNTS CHECKLIST');

  const requiredRoles = [
    'CEO',
    'Operations Manager',
    'Sales Head',
    'Academic Head',
    'Marketing Head',
    'HR Head',
    'Customer Support Head',
    'Sales Counsellor',
    'Academic Coordinator',
    'Tutor',
  ];

  for (const requiredRole of requiredRoles) {
    const role = roleList.find(r => r.name === requiredRole);
    if (!role) {
      console.log(`  ${requiredRole.padEnd(30)} : ✗ ROLE NOT FOUND IN DATABASE`);
      continue;
    }

    const mappings = erList.filter(er => er.role_id === role.role_id);
    if (mappings.length === 0) {
      console.log(`  ${requiredRole.padEnd(30)} : ✗ ROLE EXISTS but no employee assigned`);
      continue;
    }

    for (const mapping of mappings) {
      const emp = empList.find(e => e.employee_id === mapping.employee_id);
      if (!emp) {
        console.log(`  ${requiredRole.padEnd(30)} : ✗ employee_role maps to unknown employee_id ${mapping.employee_id}`);
        continue;
      }

      const ua = uaList.find(u => u.employee_id === emp.employee_id);
      const authUser = authUsers.find(u => u.email?.toLowerCase() === emp.email?.toLowerCase());

      const empStatus = emp.status;
      const uaStatus = ua ? ua.status : 'MISSING';
      const authStatus = authUser ? (authUser.email_confirmed_at ? 'Auth OK' : 'Email unconfirmed') : 'NO AUTH ACCOUNT';

      console.log(`  ${requiredRole.padEnd(30)} : ${emp.first_name} ${emp.last_name} <${emp.email}>`);
      console.log(`  ${''.padEnd(30)}   Employee: ${empStatus} | UserAccount: ${uaStatus} | ${authStatus}`);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log(' AUDIT COMPLETE — NO CHANGES WERE MADE');
  console.log('='.repeat(70) + '\n');
}

run().catch(err => {
  console.error('\nFATAL AUDIT ERROR:', err.message);
  process.exit(1);
});

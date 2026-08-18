/**
 * seed_admin.js
 * ─────────────────────────────────────────────────────────────
 * One-time script to seed the CEO role and bootstrap the primary
 * administrator account for El Score OS.
 *
 * Usage:  node scripts/seed_admin.js
 *
 * Credentials seeded:
 *   Email    : Rafsalbinyousuf@gmail.com
 *   Password : Elscore@2026!
 * ─────────────────────────────────────────────────────────────
 */

'use strict'

const path = require('path')
// Load .env.local manually (Next.js env file)
const fs = require('fs')
const envPath = path.resolve(__dirname, '..', '.env.local')
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

const { PrismaClient } = require('@prisma/client')
const { PrismaPg }     = require('@prisma/adapter-pg')
const bcrypt           = require('bcryptjs')

const ADMIN_EMAIL    = 'Rafsalbinyousuf@gmail.com'
const ADMIN_PASSWORD = 'Elscore@2026!'
const ADMIN_FIRST    = 'Rafsalbin'
const ADMIN_LAST     = 'Yousuf'
const ADMIN_PHONE    = '+91 00000 00000'  // update via HR panel later if needed
const CEO_ROLE_NAME  = 'CEO'
const TODAY          = new Date().toISOString().split('T')[0]

const connectionString =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/elscore'

const adapter = new PrismaPg({ connectionString })
const prisma  = new PrismaClient({ adapter })

async function main() {
  console.log('──────────────────────────────────────────────────')
  console.log('  El Score OS — Admin Seed Script')
  console.log(`  DB: ${connectionString.replace(/:([^@]+)@/, ':****@')}`)
  console.log('──────────────────────────────────────────────────')

  // ── 1. Ensure CEO role exists ──────────────────────────────
  let ceoRole = await prisma.role.findFirst({ where: { name: CEO_ROLE_NAME } })
  if (!ceoRole) {
    console.log(`[1/5] Creating "${CEO_ROLE_NAME}" role…`)
    ceoRole = await prisma.role.create({
      data: { name: CEO_ROLE_NAME, status: 'Active' },
    })
    console.log(`      ✓ CEO role created  (id: ${ceoRole.role_id})`)
  } else {
    console.log(`[1/5] CEO role already exists  (id: ${ceoRole.role_id})`)
  }

  // ── 2. Check if admin employee already exists ──────────────
  const existing = await prisma.employee.findFirst({
    where:   { email: { equals: ADMIN_EMAIL, mode: 'insensitive' } },
    include: { user_account: true },
  })

  if (existing) {
    console.log(
      `[2/5] Employee already exists: ${existing.first_name} ${existing.last_name} <${existing.email}>`
    )

    const ua = existing.user_account[0]
    if (ua) {
      const already = ua.password_hash
        ? await bcrypt.compare(ADMIN_PASSWORD, ua.password_hash)
        : false

      if (already) {
        console.log('[3/5] ✓ Password is already correct — no changes needed.')
      } else {
        const newHash = await bcrypt.hash(ADMIN_PASSWORD, 12)
        await prisma.user_account.update({
          where: { user_account_id: ua.user_account_id },
          data:  { password_hash: newHash, status: 'Active' },
        })
        console.log('[3/5] ✓ Password updated successfully.')
      }
    } else {
      // No user_account row yet — create one
      const hash = await bcrypt.hash(ADMIN_PASSWORD, 12)
      await prisma.user_account.create({
        data: {
          employee_id:   existing.employee_id,
          username:      ADMIN_EMAIL.split('@')[0].toLowerCase(),
          password_hash: hash,
          status:        'Active',
        },
      })
      console.log('[3/5] ✓ user_account created and password set.')
    }

    console.log('──────────────────────────────────────────────────')
    console.log('  ✅  Done! Use these credentials to log in:')
    console.log(`  Email    : ${ADMIN_EMAIL}`)
    console.log(`  Password : ${ADMIN_PASSWORD}`)
    console.log('──────────────────────────────────────────────────')
    return
  }

  // ── 3. Create employee + user_account from scratch ─────────
  console.log('[2/5] Creating admin employee record…')

  const count  = await prisma.employee.count()
  const empNo  = `EMP-${String(count + 1).padStart(4, '0')}`
  const hash   = await bcrypt.hash(ADMIN_PASSWORD, 12)
  const uname  = ADMIN_EMAIL.split('@')[0].toLowerCase()

  const newEmployee = await prisma.employee.create({
    data: {
      employee_no:  empNo,
      first_name:   ADMIN_FIRST,
      last_name:    ADMIN_LAST,
      email:        ADMIN_EMAIL,
      phone_number: ADMIN_PHONE,
      dob:          '1990-01-01',
      status:       'Active',
    },
  })
  console.log(`      ✓ Employee created  (id: ${newEmployee.employee_id}, no: ${empNo})`)

  console.log('[3/5] Creating user account…')
  await prisma.user_account.create({
    data: {
      employee_id:   newEmployee.employee_id,
      username:      uname,
      password_hash: hash,
      status:        'Active',
    },
  })
  console.log('      ✓ user_account created with hashed password')

  // ── 4. Assign CEO role + employment records ─────────────────
  console.log('[4/5] Assigning CEO role and employment records…')

  await prisma.employee_role.create({
    data: {
      employee_id: newEmployee.employee_id,
      role_id:     ceoRole.role_id,
      is_primary:  true,
    },
  })

  await prisma.employment_assignment.create({
    data: {
      employee_id:       newEmployee.employee_id,
      employment_status: 'Active',
      employment_type:   'Full-time',
      effective_date:    TODAY,
      is_active:         true,
    },
  })

  await prisma.reporting_relationship.create({
    data: {
      employee_id:    newEmployee.employee_id,
      manager_id:     null,
      effective_date: TODAY,
      is_active:      true,
    },
  })
  console.log('      ✓ Role, employment, and reporting records created')

  // ── 5. Mark org as initialized ─────────────────────────────
  console.log('[5/5] Marking organization as initialized…')
  const alreadyInit = await prisma.org_initialization.findFirst()
  if (!alreadyInit) {
    await prisma.org_initialization.create({
      data: {
        initialized_by:    newEmployee.employee_id,
        organization_name: 'El Score',
        remarks:           'Organization bootstrapped via seed_admin script.',
      },
    })
    console.log('      ✓ org_initialization record created')
  } else {
    console.log('      ℹ  Organization already initialized — skipped.')
  }

  console.log('──────────────────────────────────────────────────')
  console.log('  ✅  Admin account is ready! Use these to log in:')
  console.log(`  Email    : ${ADMIN_EMAIL}`)
  console.log(`  Password : ${ADMIN_PASSWORD}`)
  console.log('──────────────────────────────────────────────────')
}

main()
  .catch(err => {
    console.error('\n❌ Seed failed:', err.message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

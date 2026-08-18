/**
 * seed_permissions.js
 * ─────────────────────────────────────────────────────────────
 * Seeds ALL system permissions and maps every single one to the
 * CEO role with "Organization" scope (full read + write access).
 *
 * Usage:  node scripts/seed_permissions.js
 * ─────────────────────────────────────────────────────────────
 */

'use strict'

const path = require('path')
const fs   = require('fs')

// Load .env.local manually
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

const connectionString =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/elscore'

const adapter = new PrismaPg({ connectionString })
const prisma  = new PrismaClient({ adapter })

// ─────────────────────────────────────────────────────────────
// COMPLETE permission registry — every code used anywhere in
// the codebase (server actions, UI gates, evaluatePermission,
// permissionsMap, permissionRequired props).
// ─────────────────────────────────────────────────────────────
const ALL_PERMISSIONS = [
  // ── Dashboard ──────────────────────────────────────────────
  { code: 'dashboard.organization',   name: 'View Organization Dashboard',       category: 'Dashboard'     },
  { code: 'dashboard.department',     name: 'View Department Dashboard',         category: 'Dashboard'     },
  { code: 'daily_operations.view',    name: 'View Daily Operations Dashboard',   category: 'Dashboard'     },

  // ── Leads ──────────────────────────────────────────────────
  { code: 'lead.view',                name: 'View Leads',                        category: 'Leads'         },
  { code: 'lead.create',              name: 'Create Leads',                      category: 'Leads'         },
  { code: 'lead.update',              name: 'Update Leads',                      category: 'Leads'         },
  { code: 'lead.delete',              name: 'Delete Leads',                      category: 'Leads'         },

  // ── Academic ───────────────────────────────────────────────
  { code: 'academic.view',            name: 'View Academic Module',              category: 'Academic'      },

  // ── Revenue & Finance ──────────────────────────────────────
  { code: 'revenue.view',             name: 'View Revenue & Finance Data',       category: 'Finance'       },

  // ── Employees ──────────────────────────────────────────────
  { code: 'employee.view',            name: 'View Employees',                    category: 'HR'            },
  { code: 'employee.create',          name: 'Create Employees',                  category: 'HR'            },
  { code: 'employee.update',          name: 'Update Employees',                  category: 'HR'            },
  { code: 'employee.archive',         name: 'Archive Employees',                 category: 'HR'            },

  // ── HR & Roles ─────────────────────────────────────────────
  { code: 'hr.roles',                 name: 'Manage HR Roles & Permissions',     category: 'HR'            },
  { code: 'role.assign',              name: 'Assign Roles to Employees',         category: 'HR'            },

  // ── Departments ────────────────────────────────────────────
  { code: 'department.view',          name: 'View Departments',                  category: 'Organization'  },
  { code: 'department.create',        name: 'Create Departments',                category: 'Organization'  },
  { code: 'department.update',        name: 'Update Departments',                category: 'Organization'  },
  { code: 'department.archive',       name: 'Archive Departments',               category: 'Organization'  },

  // ── Designations ───────────────────────────────────────────
  { code: 'designation.view',         name: 'View Designations',                 category: 'Organization'  },
  { code: 'designation.create',       name: 'Create Designations',               category: 'Organization'  },
  { code: 'designation.update',       name: 'Update Designations',               category: 'Organization'  },
  { code: 'designation.archive',      name: 'Archive Designations',              category: 'Organization'  },

  // ── Tasks ──────────────────────────────────────────────────
  { code: 'task.create',              name: 'Create Tasks',                      category: 'Tasks'         },
  { code: 'task.assign',              name: 'Assign Tasks to Employees',         category: 'Tasks'         },
  { code: 'task.update',              name: 'Update Tasks',                      category: 'Tasks'         },
  { code: 'task.verify',              name: 'Verify / Approve Tasks',            category: 'Tasks'         },
  { code: 'task.close',               name: 'Close Tasks',                       category: 'Tasks'         },
  { code: 'task.cancel',              name: 'Cancel Tasks',                      category: 'Tasks'         },
  { code: 'task.acting',              name: 'Manage Temporary Acting Roles',     category: 'Tasks'         },

  // ── Attendance ─────────────────────────────────────────────
  { code: 'attendance.view',          name: 'View Attendance Records',           category: 'Attendance'    },
  { code: 'attendance.correct',       name: 'Correct Attendance Records',        category: 'Attendance'    },
  { code: 'attendance_policy.manage', name: 'Manage Attendance Policies',        category: 'Attendance'    },
  { code: 'working_schedule.manage',  name: 'Manage Working Schedules',          category: 'Attendance'    },
  { code: 'availability.update',      name: 'Update Employee Availability',      category: 'Attendance'    },

  // ── Approvals ──────────────────────────────────────────────
  { code: 'approval.view',            name: 'View Operational Approvals',        category: 'Approvals'     },

  // ── Notifications ──────────────────────────────────────────
  { code: 'notification.read',        name: 'Read Notifications',                category: 'Notifications' },
  { code: 'notification.create',      name: 'Create Notifications',              category: 'Notifications' },
  { code: 'notification.archive',     name: 'Archive Notifications',             category: 'Notifications' },
  { code: 'notification.delete',      name: 'Delete Notifications',              category: 'Notifications' },

  // ── History & Audit ────────────────────────────────────────
  { code: 'history.view',             name: 'View Audit History',                category: 'Audit'         },
  { code: 'history.filter',           name: 'Filter Audit History',              category: 'Audit'         },
  { code: 'history.export',           name: 'Export Audit History',              category: 'Audit'         },
  { code: 'platform.history',         name: 'View Platform-Level History',       category: 'Audit'         },

  // ── Settings ───────────────────────────────────────────────
  { code: 'settings.update',          name: 'Update Platform Settings',          category: 'Settings'      },
]

async function main() {
  console.log('──────────────────────────────────────────────────────────')
  console.log('  El Score OS — Full Permissions Seed (CEO Full Access)')
  console.log(`  Total permissions to ensure: ${ALL_PERMISSIONS.length}`)
  console.log('──────────────────────────────────────────────────────────')

  // ── 1. Find CEO role ───────────────────────────────────────
  const ceoRole = await prisma.role.findFirst({ where: { name: 'CEO' } })
  if (!ceoRole) {
    console.error('❌  CEO role not found. Run seed_admin.js first.')
    process.exit(1)
  }
  console.log(`[1/3] CEO role  →  id: ${ceoRole.role_id}`)

  // ── 2. Upsert every permission ─────────────────────────────
  console.log('[2/3] Upserting all permissions…')
  let createdPerms = 0
  let skippedPerms = 0
  const permissionIds = []

  for (const perm of ALL_PERMISSIONS) {
    const existing = await prisma.permission.findUnique({ where: { code: perm.code } })
    if (existing) {
      permissionIds.push(existing.permission_id)
      skippedPerms++
    } else {
      const newPerm = await prisma.permission.create({
        data: { name: perm.name, code: perm.code, category: perm.category, status: 'Active' },
      })
      permissionIds.push(newPerm.permission_id)
      createdPerms++
      console.log(`      + ${perm.code}`)
    }
  }
  console.log(`      ✓ ${createdPerms} new  |  ${skippedPerms} already existed`)

  // ── 3. Map every permission → CEO with Organization scope ──
  console.log('[3/3] Mapping all permissions to CEO (Organization scope)…')
  let newMappings    = 0
  let updatedScope   = 0
  let alreadyCorrect = 0

  for (const permId of permissionIds) {
    const existing = await prisma.role_permission.findFirst({
      where: { role_id: ceoRole.role_id, permission_id: permId },
    })

    if (!existing) {
      await prisma.role_permission.create({
        data: { role_id: ceoRole.role_id, permission_id: permId, scope: 'Organization' },
      })
      newMappings++
    } else if (existing.scope !== 'Organization') {
      // Upgrade scope to Organization if it was set lower
      await prisma.role_permission.update({
        where: { role_permission_id: existing.role_permission_id },
        data:  { scope: 'Organization' },
      })
      updatedScope++
    } else {
      alreadyCorrect++
    }
  }

  console.log(`      ✓ ${newMappings} new  |  ${updatedScope} scope upgraded  |  ${alreadyCorrect} already correct`)

  // ── Summary ────────────────────────────────────────────────
  const totalPermCount = await prisma.permission.count()
  const totalMapCount  = await prisma.role_permission.count({ where: { role_id: ceoRole.role_id } })

  console.log('──────────────────────────────────────────────────────────')
  console.log('  ✅  CEO now has FULL READ + WRITE access to everything.')
  console.log(`  Permissions in DB       : ${totalPermCount}`)
  console.log(`  CEO role-permission maps: ${totalMapCount}  (scope: Organization)`)
  console.log('──────────────────────────────────────────────────────────')
}

main()
  .catch(err => {
    console.error('\n❌ Seed failed:', err.message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

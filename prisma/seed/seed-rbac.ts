import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/elscore'
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter } as any)

const departments = [
  { name: 'Administration', code: 'ADMIN' },
  { name: 'Human Resources', code: 'HR' },
  { name: 'Marketing', code: 'MKT' },
  { name: 'Sales', code: 'SALES' },
  { name: 'Academics', code: 'ACAD' },
  { name: 'Finance', code: 'FIN' }
]

const roles = [
  { name: 'CEO' },
  { name: 'Executive Manager' },
  { name: 'Operation Manager' },
  { name: 'HR Manager' },
  { name: 'HR Executive (Tutor Recruitment)' },
  { name: 'Marketing Executive' },
  { name: 'Performance Marketer' },
  { name: 'Graphic Designer' },
  { name: 'Sales Head' },
  { name: 'Sales Counsellor' },
  { name: 'Academic Head' },
  { name: 'Academic Coordinator' },
  { name: 'Demo Coordinator' },
  { name: 'Accountant' }
]

const permissions = [
  'revenue.view', 'lead.view', 'lead.create', 'lead.update', 'lead.assign',
  'academic.view', 'hr.roles',
  'employee.view', 'employee.create', 'employee.update', 'employee.archive',
  'department.view', 'designation.view',
  'approval.view', 'platform.history', 'notification.read',
  'daily_operations.view', 'attendance.view', 'finance.view',
  'demo.view', 'demo.assign', 'task.assign',
  'dashboard.organization', 'dashboard.department'
]

const rolePermissions = [
  {
    role: 'CEO',
    permissions: permissions,
    scope: 'Organization'
  },
  {
    role: 'Executive Manager',
    permissions: permissions.filter(p => p.includes('.view') || p.includes('.read') || p.includes('.list')),
    scope: 'Organization'
  },
  {
    role: 'Operation Manager',
    permissions: permissions.filter(p => p !== 'finance.view' && p !== 'revenue.view'),
    scope: 'Organization'
  },
  {
    role: 'Marketing Executive',
    permissions: ['lead.view', 'lead.create', 'lead.update'],
    scope: 'Organization'
  },
  {
    role: 'Performance Marketer',
    permissions: ['lead.view', 'lead.create', 'lead.update'],
    scope: 'Organization'
  },
  {
    role: 'Sales Head',
    permissions: ['revenue.view', 'lead.view', 'lead.create', 'lead.update', 'lead.assign', 'demo.view', 'demo.assign', 'task.assign', 'dashboard.organization', 'employee.view'],
    scope: 'Organization'
  },
  {
    role: 'Sales Counsellor',
    permissions: ['revenue.view', 'lead.view', 'demo.view', 'demo.assign'],
    scope: 'Own'
  },
  // All other roles get no additional permissions, so they can only check in/out
  { role: 'HR Manager', permissions: [], scope: 'Own' },
  { role: 'HR Executive (Tutor Recruitment)', permissions: [], scope: 'Own' },
  { role: 'Graphic Designer', permissions: [], scope: 'Own' },
  { role: 'Academic Head', permissions: [], scope: 'Own' },
  { role: 'Academic Coordinator', permissions: [], scope: 'Own' },
  { role: 'Demo Coordinator', permissions: ['demo.view', 'demo.assign', 'notification.read'], scope: 'Organization' },
  { role: 'Accountant', permissions: [], scope: 'Own' }
]

async function main() {
  try {
    console.log('Seeding Departments...')
    for (const d of departments) {
      await prisma.department.upsert({
        where: { name: d.name },
        update: {},
        create: { name: d.name, code: d.code, status: 'Active' }
      })
    }

    console.log('Seeding Permissions...')
    for (const p of permissions) {
      await prisma.permission.upsert({
        where: { code: p },
        update: {},
        create: { name: p, code: p, category: p.split('.')[0], status: 'Active' }
      })
    }

    console.log('Seeding Roles...')
    for (const r of roles) {
      await prisma.role.upsert({
        where: { name: r.name },
        update: {},
        create: { name: r.name, status: 'Active' }
      })
    }

    console.log('Clearing existing Role Permissions to apply new clean state...')
    await prisma.role_permission.deleteMany({})

    console.log('Seeding Role Permissions...')
    for (const rp of rolePermissions) {
      const role = await prisma.role.findUnique({ where: { name: rp.role } })
      if (!role) continue
      
      for (const p of rp.permissions) {
        const permission = await prisma.permission.findUnique({ where: { code: p } })
        if (!permission) continue
        
        await prisma.role_permission.create({
          data: {
            role_id: role.role_id,
            permission_id: permission.permission_id,
            scope: rp.scope
          }
        })
      }
    }
    
    console.log('Seeding completed successfully.')
  } catch (error) {
    console.error('Error during seeding:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()

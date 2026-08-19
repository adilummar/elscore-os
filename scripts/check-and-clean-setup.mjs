import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { config } from 'dotenv'

config({ path: '.env.local' })
config({ path: '.env' })

const connectionString = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/elscore'
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const emp = await prisma.employee.findFirst({ where: { email: 'admin@elscore.com' } })
  const orgInitCount = await prisma.org_initialization.count()

  console.log('\n=== Setup State Check ===')
  console.log('org_initialization records:', orgInitCount)
  console.log('Employee with admin@elscore.com:', emp ? JSON.stringify(emp, null, 2) : 'NOT FOUND')

  if (!emp) {
    console.log('\n✅ No orphaned record found. Setup should work fine.')
    return
  }

  if (orgInitCount > 0) {
    console.log('\n⚠️  org_initialization exists — org is ALREADY fully initialized. Do NOT delete.')
    return
  }

  console.log('\n🧹 Orphaned record found (setup was partially run before). Cleaning up...')

  // Clean up in safe order: roles → employment assignments → reporting relationships → user accounts → employee
  const empId = emp.employee_id

  const roles = await prisma.employee_role.findMany({ where: { employee_id: empId } })
  for (const r of roles) {
    await prisma.employee_role.delete({ where: { employee_role_id: r.employee_role_id } })
    console.log('  Deleted employee_role:', r.employee_role_id)
  }

  const assignments = await prisma.employment_assignment.findMany({ where: { employee_id: empId } })
  for (const a of assignments) {
    await prisma.employment_assignment.delete({ where: { employment_assignment_id: a.employment_assignment_id } })
    console.log('  Deleted employment_assignment:', a.employment_assignment_id)
  }

  const relationships = await prisma.reporting_relationship.findMany({ where: { employee_id: empId } })
  for (const r of relationships) {
    await prisma.reporting_relationship.delete({ where: { reporting_relationship_id: r.reporting_relationship_id } })
    console.log('  Deleted reporting_relationship:', r.reporting_relationship_id)
  }

  const accounts = await prisma.user_account.findMany({ where: { employee_id: empId } })
  for (const a of accounts) {
    await prisma.user_account.delete({ where: { user_account_id: a.user_account_id } })
    console.log('  Deleted user_account:', a.user_account_id)
  }

  await prisma.employee.delete({ where: { employee_id: empId } })
  console.log('  Deleted employee:', empId)

  console.log('\n✅ Cleanup complete! Go back to the Setup Wizard and click "Bootstrap Ledger" again.')
}

main()
  .catch(e => { console.error('Error:', e.message); process.exit(1) })
  .finally(() => prisma.$disconnect())

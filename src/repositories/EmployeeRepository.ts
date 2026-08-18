import prisma from '@/lib/db/prisma'
import type { employee, Prisma } from '@prisma/client'

export type Employee = employee
export type RawEmployee = employee
export type EmployeeInsert = Prisma.employeeUncheckedCreateInput
export type EmployeeUpdate = Prisma.employeeUncheckedUpdateInput

export class EmployeeRepository {
  static async getEmployeeById(employeeId: string): Promise<RawEmployee | null> {
    return prisma.employee.findUnique({ where: { employee_id: employeeId } })
  }

  static async getEmployeeByEmail(email: string): Promise<RawEmployee | null> {
    return prisma.employee.findFirst({ where: { email } })
  }

  static async getEmployeeByPhone(phone: string): Promise<RawEmployee | null> {
    return prisma.employee.findFirst({ where: { phone_number: phone } })
  }

  static async listEmployees(): Promise<RawEmployee[]> {
    return prisma.employee.findMany({ orderBy: { created_at: 'desc' } })
  }

  static async createEmployee(data: EmployeeInsert): Promise<RawEmployee> {
    return prisma.employee.create({ data })
  }

  static async updateEmployee(employeeId: string, data: EmployeeUpdate): Promise<RawEmployee> {
    return prisma.employee.update({
      where: { employee_id: employeeId },
      data,
    })
  }

  static async archiveEmployee(employeeId: string): Promise<RawEmployee> {
    return prisma.employee.update({
      where: { employee_id: employeeId },
      data: { status: 'Archived' },
    })
  }

  /**
   * @deprecated Physical deletion is PERMANENTLY PROHIBITED under the Organization OS Governance Framework.
   */
  static async deleteEmployee(_employeeId: string): Promise<void> {
    throw new Error(
      'Governance Error: Physical deletion of employee records is prohibited. ' +
      'Use archiveEmployee() to deactivate the employee instead.'
    )
  }

  static async generateEmployeeNo(): Promise<string> {
    try {
      const result = await prisma.$queryRaw<[{ next_employee_no: string }]>`SELECT next_employee_no()`
      return result[0]?.next_employee_no ?? `EMP-${Math.floor(10000 + Math.random() * 90000)}`
    } catch {
      return `EMP-${Math.floor(10000 + Math.random() * 90000)}`
    }
  }

  static async getEmployeesByIds(employeeIds: string[]): Promise<RawEmployee[]> {
    if (employeeIds.length === 0) return []
    return prisma.employee.findMany({ where: { employee_id: { in: employeeIds } } })
  }
}

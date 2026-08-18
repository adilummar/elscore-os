import prisma from '@/lib/db/prisma'
import type { user_account, Prisma } from '@prisma/client'

export type RawUserAccount = user_account
export type UserAccountInsert = Prisma.user_accountUncheckedCreateInput
export type UserAccountUpdate = Prisma.user_accountUncheckedUpdateInput

export class UserAccountRepository {
  static async getUserAccountById(userAccountId: string): Promise<RawUserAccount | null> {
    return prisma.user_account.findUnique({ where: { user_account_id: userAccountId } })
  }

  static async getUserAccountByEmployeeId(employeeId: string): Promise<RawUserAccount | null> {
    return prisma.user_account.findFirst({ where: { employee_id: employeeId } })
  }

  static async getUserAccountByUsername(username: string): Promise<RawUserAccount | null> {
    return prisma.user_account.findFirst({ where: { username } })
  }

  /**
   * Looks up a user_account by the employee's email address.
   * Used by NextAuth to resolve the account from a session email.
   */
  static async getUserAccountByEmail(email: string): Promise<RawUserAccount | null> {
    const employee = await prisma.employee.findFirst({
      where: { email },
      select: { employee_id: true },
    })
    if (!employee) return null
    return prisma.user_account.findFirst({ where: { employee_id: employee.employee_id } })
  }

  /**
   * @deprecated Kept for legacy compatibility. Use getUserAccountByEmail instead.
   * Previously searched by Supabase auth user ID (user_id column).
   */
  static async getUserAccountByAuthUserId(authUserId: string): Promise<RawUserAccount | null> {
    return prisma.user_account.findFirst({ where: { user_id: authUserId } })
  }

  static async createUserAccount(data: UserAccountInsert): Promise<RawUserAccount> {
    return prisma.user_account.create({ data: data as Prisma.user_accountUncheckedCreateInput })
  }

  static async updateUserAccount(
    userAccountId: string,
    data: UserAccountUpdate
  ): Promise<RawUserAccount> {
    return prisma.user_account.update({
      where: { user_account_id: userAccountId },
      data: data as Prisma.user_accountUncheckedUpdateInput,
    })
  }

  static async listUserAccounts(): Promise<RawUserAccount[]> {
    return prisma.user_account.findMany()
  }

  /**
   * @deprecated Physical deletion of user accounts is PERMANENTLY PROHIBITED under the Organization OS Governance Framework.
   * Deactivate the account via status update instead.
   * This method throws unconditionally to prevent any accidental deletion.
   */
  static async deleteUserAccount(_userAccountId: string): Promise<void> {
    throw new Error(
      'Governance Error: Physical deletion of user accounts is prohibited. ' +
      'Set the account status to Inactive instead.'
    )
  }
}

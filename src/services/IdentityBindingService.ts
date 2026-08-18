/**
 * IdentityBindingService
 * =====================
 * Organization OS — Authentication Account Management
 *
 * With local PostgreSQL + NextAuth, there is no separate Auth users table.
 * The user_account row is the source of identity, and login is authenticated
 * against the locally-stored bcrypt password_hash via Auth.js Credentials.
 *
 * This service provides legacy-compatible helpers for account lookup and
 * password provisioning that were previously handled by Supabase Auth.
 */

import prisma from '@/lib/db/prisma'

// ─── Types ──────────────────────────────────────────────────────────────────

export interface BindingCandidate {
  userAccountId: string
  employeeId: string
  employeeEmail: string
  username: string
  status: string
}

export interface BindingResult {
  userAccountId: string
  employeeId: string
  employeeEmail: string
  outcome:
    | 'bound'
    | 'already_bound'
    | 'auth_user_missing'
    | 'email_mismatch'
    | 'employee_missing'
    | 'db_error'
  authUserId?: string
  error?: string
}

export interface BindingReport {
  total: number
  bound: number
  alreadyBound: number
  authUserMissing: number
  emailMismatch: number
  employeeMissing: number
  errors: number
  results: BindingResult[]
  executedAt: string
}

// ─── Service ─────────────────────────────────────────────────────────────────

export class IdentityBindingService {
  /**
   * Returns all user_account rows that have no password configured.
   * These are candidates for password provisioning (previously identity binding).
   */
  static async findUnboundAccounts(): Promise<BindingCandidate[]> {
    const accounts = await prisma.user_account.findMany({
      where: { password_hash: null },
      select: {
        user_account_id: true,
        employee_id: true,
        username: true,
        status: true,
      },
    })

    const candidates: BindingCandidate[] = []
    for (const account of accounts) {
      const employee = await prisma.employee.findUnique({
        where: { employee_id: account.employee_id },
        select: { email: true },
      })
      if (!employee) {
        console.warn(`[IdentityBindingService] Could not load employee for user_account ${account.user_account_id}`)
        continue
      }
      candidates.push({
        userAccountId: account.user_account_id,
        employeeId: account.employee_id,
        employeeEmail: employee.email,
        username: account.username,
        status: account.status,
      })
    }

    return candidates
  }

  /**
   * Completes the account's password provisioning (previously "binding").
   * Sets the local password_hash so the user can log in via Credentials.
   */
  static async bindIdentity(
    userAccountId: string,
    employeeEmail: string,
    password?: string
  ): Promise<BindingResult> {
    const account = await prisma.user_account.findUnique({
      where: { user_account_id: userAccountId },
    })

    if (!account) {
      return { userAccountId, employeeId: '', employeeEmail, outcome: 'db_error', error: 'user_account row not found' }
    }

    // Already has a password?
    if (account.password_hash) {
      return {
        userAccountId,
        employeeId: account.employee_id,
        employeeEmail,
        outcome: 'already_bound',
      }
    }

    const employee = await prisma.employee.findUnique({
      where: { employee_id: account.employee_id },
      select: { email: true },
    })

    if (!employee) {
      return {
        userAccountId,
        employeeId: account.employee_id,
        employeeEmail,
        outcome: 'employee_missing',
        error: 'Employee row not found',
      }
    }

    if (employee.email.toLowerCase().trim() !== employeeEmail.toLowerCase().trim()) {
      return {
        userAccountId,
        employeeId: account.employee_id,
        employeeEmail,
        outcome: 'email_mismatch',
        error: `Email mismatch: employee has "${employee.email}", caller provided "${employeeEmail}"`,
      }
    }

    // With NextAuth, there is no external Auth user to bind. If no password is
    // supplied, report as auth_user_missing to keep the report format stable.
    if (!password) {
      return {
        userAccountId,
        employeeId: account.employee_id,
        employeeEmail,
        outcome: 'auth_user_missing',
        error: 'No Supabase Auth user exists locally. Use registration to provision a password.',
      }
    }

    try {
      const bcrypt = await import('bcryptjs')
      const passwordHash = await bcrypt.hash(password, 12)
      await prisma.user_account.update({
        where: { user_account_id: userAccountId },
        data: { password_hash: passwordHash, updated_at: new Date() },
      })
      return {
        userAccountId,
        employeeId: account.employee_id,
        employeeEmail,
        outcome: 'bound',
      }
    } catch (err: any) {
      return {
        userAccountId,
        employeeId: account.employee_id,
        employeeEmail,
        outcome: 'db_error',
        error: `Database write failed: ${err.message}`,
      }
    }
  }

  /**
   * Verifies an account has a password configured.
   */
  static async verifyBinding(userAccountId: string): Promise<{ bound: boolean; userId: string | null }> {
    const account = await prisma.user_account.findUnique({
      where: { user_account_id: userAccountId },
      select: { password_hash: true },
    })
    if (!account) return { bound: false, userId: null }
    return { bound: account.password_hash !== null, userId: account.password_hash }
  }

  /**
   * Runs the full password-provisioning process for ALL accounts without passwords.
   * This is the entry point used by the admin binding script.
   */
  static async runFullBinding(): Promise<BindingReport> {
    const candidates = await IdentityBindingService.findUnboundAccounts()

    const report: BindingReport = {
      total: candidates.length,
      bound: 0,
      alreadyBound: 0,
      authUserMissing: 0,
      emailMismatch: 0,
      employeeMissing: 0,
      errors: 0,
      results: [],
      executedAt: new Date().toISOString(),
    }

    for (const candidate of candidates) {
      const result = await IdentityBindingService.bindIdentity(
        candidate.userAccountId,
        candidate.employeeEmail
      )

      report.results.push(result)

      switch (result.outcome) {
        case 'bound':            report.bound++;             break
        case 'already_bound':    report.alreadyBound++;      break
        case 'auth_user_missing': report.authUserMissing++;  break
        case 'email_mismatch':   report.emailMismatch++;     break
        case 'employee_missing': report.employeeMissing++;   break
        case 'db_error':         report.errors++;            break
      }
    }

    return report
  }
}
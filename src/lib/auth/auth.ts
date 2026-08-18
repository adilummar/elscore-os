import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/db/prisma'

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required.')
        }

        const emailTrimmed = credentials.email.trim()

        // Look up employee by email or username (case-insensitive)
        const employee = await prisma.employee.findFirst({
          where: {
            OR: [
              { email: { equals: emailTrimmed, mode: 'insensitive' } },
              { user_account: { some: { username: { equals: emailTrimmed, mode: 'insensitive' } } } }
            ]
          },
          include: { user_account: true }
        })

        if (!employee) {
          throw new Error('No account found with this email address.')
        }

        if (employee.status === 'Archived') {
          throw new Error('This account has been deactivated. Please contact your administrator.')
        }

        // Look up user_account for password hash
        const userAccount = await prisma.user_account.findFirst({
          where: { employee_id: employee.employee_id },
        })

        if (!userAccount || !userAccount.password_hash) {
          throw new Error('Account not configured for login. Please contact your administrator.')
        }

        if (userAccount.status !== 'Active') {
          throw new Error('Account is inactive or locked. Please contact your administrator.')
        }

        const passwordValid = await bcrypt.compare(credentials.password, userAccount.password_hash)

        if (!passwordValid) {
          throw new Error('Incorrect password. Please try again.')
        }

        return {
          id: userAccount.user_account_id,
          email: employee.email,
          name: `${employee.first_name} ${employee.last_name}`,
          employeeId: employee.employee_id,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.employeeId = (user as any).employeeId
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        ;(session.user as any).employeeId = token.employeeId as string
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET ?? 'dev-secret-change-in-production',
}

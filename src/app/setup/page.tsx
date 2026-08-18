import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { OrgInitializationRepository } from '@/repositories/OrgInitializationRepository'
import { SetupWizardClient } from './SetupWizardClient'

export const metadata: Metadata = {
  title: 'Organization Setup Wizard',
  description: 'Initialize your organization setup and bootstrap the admin dashboard'
}

export default async function SetupPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect('/login')
  }

  // Guard: If organization has already been initialized, redirect to dashboard
  const initialized = await OrgInitializationRepository.isInitialized()
  if (initialized) {
    redirect('/dashboard')
  }

  return (
    <SetupWizardClient
      userEmail={session.user.email || ''}
    />
  )
}
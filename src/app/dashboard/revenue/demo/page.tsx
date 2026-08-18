import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'
import { getDemoWorkspaceDataAction } from './actions'
import { DemoClient } from './DemoClient'
import { getUserRoleContext } from '../sales/actions'

export const metadata = {
  title: 'Demo Management | El Score OS',
}

export default async function DemoPage() {
  try {
    await verifyPermission('demo.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  const result = await getDemoWorkspaceDataAction()
  const { isExecManager, isMarketing, isSalesHead, isSalesCounsellor, isCEO } = await getUserRoleContext()
  const isReadOnly = (isExecManager || isMarketing || isSalesHead || isSalesCounsellor) && !isCEO

  if (!result.success) {
    redirect('/dashboard?error=' + encodeURIComponent(result.error || 'Failed to load demo workspace.'))
  }

  return (
    <DemoClient
      initialDemos={result.demos}
      employees={result.employees}
      isReadOnly={isReadOnly}
    />
  )
}

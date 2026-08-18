import { ComingSoon } from '@/components/ui/ComingSoon'
import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Classes Registry',
}

export default async function Page() {
  try {
    await verifyPermission('academic.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  return <ComingSoon title="Classes Registry" module="Academic OS" />
}

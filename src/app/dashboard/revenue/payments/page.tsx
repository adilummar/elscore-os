import { ComingSoon } from '@/components/ui/ComingSoon'
import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Payments Ledger',
}

export default async function Page() {
  try {
    await verifyPermission('revenue.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  return <ComingSoon title="Payments Ledger" module="Revenue Engine" />
}

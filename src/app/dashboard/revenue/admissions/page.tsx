import { ComingSoon } from '@/components/ui/ComingSoon'
import { verifyPermission } from '@/lib/auth/permissions'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Student Admissions',
}

export default async function Page() {
  try {
    await verifyPermission('revenue.view')
  } catch (err: any) {
    redirect('/dashboard?error=' + encodeURIComponent(err.message))
  }

  return <ComingSoon title="Student Admissions" module="Revenue Engine" />
}

'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentEmployeeId } from '@/lib/auth/server'
import { EmployeeService } from '@/services/EmployeeService'

export async function initializeOrganizationAction(formData: {
  firstName: string
  lastName: string
  phone: string
}) {
  let employeeId: string
  try {
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: 'You must be logged in to initialize the organization.' }
  }

  if (!formData.firstName || !formData.lastName || !formData.phone) {
    return { success: false, error: 'All fields are required.' }
  }

  try {
    // Get the user email from the session
    const session = await (await import('next-auth')).getServerSession((await import('@/lib/auth/auth')).authOptions)
    const userEmail = session?.user?.email

    await EmployeeService.initializeOrganization(
      userEmail!,
      employeeId,
      formData.firstName,
      formData.lastName,
      formData.phone
    )

    revalidatePath('/dashboard')
    revalidatePath('/setup')

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to initialize organization.' }
  }
}
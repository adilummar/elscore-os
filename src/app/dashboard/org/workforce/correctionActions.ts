'use server'

import { verifyPermission, getCurrentEmployeeId } from '@/lib/auth/permissions'
import { verifyAuth } from '@/lib/supabase/server'
import { WorkforceService } from '@/services/WorkforceService'
import { revalidatePath } from 'next/cache'
import { attendanceCorrectionSchema } from '@/lib/validation/workforce.schema'

export async function submitCorrectionAction(formData: {
  original_attendance_id: string
  check_in_at?: string | null
  check_out_at?: string | null
  remarks: string
}) {
  let employeeId: string
  try {
    await verifyPermission('attendance.correct')
    employeeId = await getCurrentEmployeeId()
  } catch (err: any) {
    return { success: false, error: err.message }
  }

  const validation = attendanceCorrectionSchema.safeParse(formData)
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || 'Invalid correction request.',
    }
  }

  try {
    const record = await WorkforceService.submitCorrection(validation.data, employeeId)
    revalidatePath('/dashboard/org/workforce')
    return { success: true, data: record }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to submit correction request.' }
  }
}

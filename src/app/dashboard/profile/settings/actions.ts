'use server'

import { updateUserPassword, getServerUser } from '@/lib/auth/server'

export async function updatePasswordAction(password: string) {
  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' }
  }

  try {
    const user = await getServerUser()
    if (!user) {
      return { success: false, error: 'Not authenticated.' }
    }

    await updateUserPassword(user.id, password)
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
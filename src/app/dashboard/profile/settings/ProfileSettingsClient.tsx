'use client'

import * as React from 'react'
import { KeyRound, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { updatePasswordAction } from './actions'

interface ProfileSettingsClientProps {
  employee: {
    first_name: string
    last_name: string
    email: string
    status: string
  }
  departmentName: string
  designationName: string
  roleName: string
}

export function ProfileSettingsClient({
  employee,
  departmentName,
  designationName,
  roleName
}: ProfileSettingsClientProps) {
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [success, setSuccess] = React.useState('')
  const [error, setError] = React.useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!newPassword) {
      setError('Password cannot be empty.')
      return
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)
    try {
      const res = await updatePasswordAction(newPassword)
      if (res.success) {
        setSuccess('Password updated successfully!')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        setError(res.error || 'Failed to update password.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto py-4">
      <div>
        <h1 className="text-2xl font-black text-text tracking-tight">Account Settings</h1>
        <p className="text-xs text-text-muted">Manage your profile details and update your security credentials.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Profile Details (Read-only) */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <Card className="border-border-color/60 bg-surface shadow-sm">
            <CardHeader className="border-b border-border-color/40 pb-3">
              <CardTitle className="text-xs font-bold text-text-subtle uppercase tracking-wider">
                Profile Registry Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-4">
              <div>
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Full Name</span>
                <p className="text-sm font-semibold text-text">{employee.first_name} {employee.last_name}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Email Address</span>
                <p className="text-sm font-semibold text-text">{employee.email}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Primary System Role</span>
                <p className="text-sm font-semibold text-text">{roleName || '—'}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Department</span>
                <p className="text-sm font-semibold text-text">{departmentName || '—'}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Designation</span>
                <p className="text-sm font-semibold text-text">{designationName || '—'}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-subtle font-bold uppercase tracking-wider">Employment Status</span>
                <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-950/60 border border-emerald-800 text-emerald-400">
                  {employee.status}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Change Password Form */}
        <div className="md:col-span-7">
          <Card className="border-border-color/60 bg-surface shadow-sm">
            <CardHeader className="border-b border-border-color/40 pb-3">
              <CardTitle className="text-xs font-bold text-text-subtle uppercase tracking-wider flex items-center gap-2">
                <KeyRound size={14} className="text-sky-400" />
                <span>Security Settings & Password</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="Min 8 characters..."
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <p className="text-[10px] text-text-subtle">Ensure it is strong and contains mixed character sets.</p>
                </div>

                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="Repeat new password..."
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />

                {success && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-950/50 border border-emerald-800/80 text-emerald-400 text-xs">
                    <CheckCircle2 size={16} />
                    <span>{success}</span>
                  </div>
                )}

                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-950/50 border border-rose-800/80 text-rose-400 text-xs">
                    <AlertTriangle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="primary" size="sm" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin mr-1.5" />
                        <span>Saving changes...</span>
                      </>
                    ) : (
                      <span>Update Password</span>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

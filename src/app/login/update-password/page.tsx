'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Logo } from '@/components/Logo'
import { updatePasswordAction } from './actions'

export default function UpdatePasswordPage() {
  const router = useRouter()
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [isPending, setIsPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password || !confirmPassword) {
      setError('Both password fields are required.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setIsPending(true)
    setError(null)
    try {
      const res = await updatePasswordAction(password)
      if (res.success) {
        setSuccess(true)
        setTimeout(() => {
          router.push('/dashboard')
        }, 1500)
      } else {
        setError(res.error || 'Failed to update password.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg)',
        padding: '24px',
      }}
    >
      {/* Ambient glow */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '400px',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px',
        }}
      >
        {/* Wordmark */}
        <div style={{ textAlign: 'center' }}>
          <Logo variant="full" />
        </div>

        {/* Card */}
        <div
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
            padding: '32px',
            boxShadow: 'var(--shadow-lg), var(--shadow-glow)',
          }}
        >
          <h1
            style={{
              margin: '0 0 4px',
              fontSize: '18px',
              fontWeight: 700,
              color: 'var(--color-text)',
            }}
          >
            Reset Password
          </h1>
          <p
            style={{
              margin: '0 0 28px',
              fontSize: '13px',
              color: 'var(--color-text-muted)',
            }}
          >
            Please set a new secure password for your account.
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ width: '100%' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-error-subtle)',
                    border: '1px solid rgba(239,68,68,0.25)',
                    color: '#fca5a5',
                    fontSize: '13px',
                    lineHeight: 1.5,
                  }}
                >
                  {error}
                </div>
              )}

              {/* Success message */}
              {success && (
                <div
                  role="alert"
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(16,185,129,0.1)',
                    border: '1px solid rgba(16,185,129,0.25)',
                    color: '#a7f3d0',
                    fontSize: '13px',
                    lineHeight: 1.5,
                  }}
                >
                  Password updated successfully! Redirecting…
                </div>
              )}

              {/* Password */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label
                  htmlFor="password"
                  style={{
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--color-text-muted)',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  New Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  disabled={isPending || success}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    background: 'var(--color-surface-3)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-text)',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--color-accent)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--color-border)')}
                />
              </div>

              {/* Confirm Password */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label
                  htmlFor="confirmPassword"
                  style={{
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--color-text-muted)',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  disabled={isPending || success}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    background: 'var(--color-surface-3)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-text)',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--color-accent)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--color-border)')}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isPending || success}
                style={{
                  marginTop: '4px',
                  width: '100%',
                  padding: '12px',
                  background: isPending || success ? 'var(--color-surface-3)' : 'var(--color-accent)',
                  color: isPending || success ? 'var(--color-text-muted)' : '#ffffff',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '14px',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  cursor: isPending || success ? 'not-allowed' : 'pointer',
                  transition: 'background 0.15s, opacity 0.15s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
                onMouseEnter={e => {
                  if (!isPending && !success) e.currentTarget.style.background = 'var(--color-accent-hover)'
                }}
                onMouseLeave={e => {
                  if (!isPending && !success) e.currentTarget.style.background = 'var(--color-accent)'
                }}
              >
                {isPending ? (
                  <>
                    <Spinner />
                    Saving password…
                  </>
                ) : (
                  'Update Password'
                )}
              </button>

            </div>
          </form>
        </div>

        {/* Footer */}
        <p
          style={{
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--color-text-subtle)',
          }}
        >
          Access is restricted to authorised staff only.
        </p>
      </div>
    </main>
  )
}

function Spinner() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      style={{ animation: 'spin 0.75s linear infinite' }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.25" />
      <path d="M7 1.5A5.5 5.5 0 0 1 12.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

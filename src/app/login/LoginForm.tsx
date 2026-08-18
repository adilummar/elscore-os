'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

type LoginState = { error: string | null; isPending: boolean }

export function LoginForm() {
  const [state, setState] = useState<LoginState>({ error: null, isPending: false })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setState({ error: null, isPending: true })

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) {
      setState({ error: 'Email and password are required.', isPending: false })
      return
    }

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl: '/dashboard',
      })

      if (result?.error) {
        // Normalize NextAuth error messages
        let errorMsg = result.error
        if (errorMsg.includes('credentials') || errorMsg.includes('password')) {
          errorMsg = 'Incorrect email or password.'
        } else if (
          errorMsg.includes('deactivated') ||
          errorMsg.includes('inactive') ||
          errorMsg.includes('locked')
        ) {
          errorMsg = 'Your account is deactivated or locked. Contact your administrator.'
        } else if (errorMsg.includes('configured')) {
          errorMsg = 'Account not configured for login. Contact your administrator.'
        }
        setState({ error: errorMsg, isPending: false })
        return
      }

      if (!result?.ok) {
        setState({ error: 'Login failed. Please try again.', isPending: false })
        return
      }

      // Success — redirect happens via router or NextAuth
      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      if (err?.message === 'NEXT_REDIRECT') throw err
      console.error('[login] Unexpected error:', err)
      setState({ error: 'Login failed. Please try again.', isPending: false })
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Error message */}
        {state.error && (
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
            {state.error}
          </div>
        )}

        {/* Email */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="email"
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--color-text-muted)',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={state.isPending}
            placeholder="you@elscore.com"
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
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={state.isPending}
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
          disabled={state.isPending}
          style={{
            marginTop: '4px',
            width: '100%',
            padding: '12px',
            background: state.isPending ? 'var(--color-surface-3)' : 'var(--color-accent)',
            color: state.isPending ? 'var(--color-text-muted)' : '#ffffff',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            fontSize: '14px',
            fontWeight: 600,
            letterSpacing: '0.02em',
            cursor: state.isPending ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s, opacity 0.15s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
          onMouseEnter={e => {
            if (!state.isPending) e.currentTarget.style.background = 'var(--color-accent-hover)'
          }}
          onMouseLeave={e => {
            if (!state.isPending) e.currentTarget.style.background = 'var(--color-accent)'
          }}
        >
          {state.isPending ? (
            <>
              <Spinner />
              Signing in…
            </>
          ) : (
            'Sign In'
          )}
        </button>

      </div>
    </form>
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
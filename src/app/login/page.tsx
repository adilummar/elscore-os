import type { Metadata } from 'next'
import { Logo } from '@/components/Logo'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign In',
}

export default function LoginPage() {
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
            Welcome back
          </h1>
          <p
            style={{
              margin: '0 0 28px',
              fontSize: '13px',
              color: 'var(--color-text-muted)',
            }}
          >
            Sign in to access the dashboard
          </p>

          <LoginForm />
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

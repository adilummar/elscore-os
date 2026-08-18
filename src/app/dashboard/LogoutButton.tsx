'use client'

import { useTransition } from 'react'
import { signOut } from 'next-auth/react'

export function LogoutButton() {
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      await signOut({ callbackUrl: '/login' })
    })
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      title="Sign out"
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        background: 'none',
        border: '1px solid transparent',
        borderRadius: 'var(--radius-md)',
        color: isPending ? 'var(--color-text-subtle)' : 'var(--color-text-muted)',
        fontSize: '13px',
        fontWeight: 500,
        cursor: isPending ? 'not-allowed' : 'pointer',
        transition: 'background 0.15s, color 0.15s, border-color 0.15s',
        textAlign: 'left',
      }}
      onMouseEnter={e => {
        if (!isPending) {
          e.currentTarget.style.background = 'var(--color-error-subtle)'
          e.currentTarget.style.color = '#fca5a5'
          e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)'
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'none'
        e.currentTarget.style.color = 'var(--color-text-muted)'
        e.currentTarget.style.borderColor = 'transparent'
      }}
    >
      {/* Icon */}
      <svg
        width="15"
        height="15"
        viewBox="0 0 15 15"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0, opacity: isPending ? 0.4 : 1 }}
      >
        <path
          d="M3 1.5H8.5M3 13.5H8.5M3 1.5V13.5M3 1.5L1 3.5M3 13.5L1 11.5M10.5 5.5L13 8M13 8L10.5 10.5M13 8H6"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {isPending ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
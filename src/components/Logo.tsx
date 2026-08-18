interface LogoProps {
  /** 'full' = login page (large + tagline), 'compact' = sidebar */
  variant?: 'full' | 'compact'
}

/**
 * El Score OS typographic wordmark.
 * No icon — pure typography, professional enterprise feel.
 * Replace this component when the official brand identity is ready.
 */
export function Logo({ variant = 'compact' }: LogoProps) {
  if (variant === 'full') {
    return (
      <div style={{ textAlign: 'center', userSelect: 'none' }}>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '28px',
            fontWeight: 800,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--color-text)',
            lineHeight: 1,
          }}
        >
          <span style={{ color: 'var(--color-accent)' }}>EL</span>
          {' '}
          <span>SCORE</span>
          {' '}
          <span style={{ color: 'var(--color-accent)' }}>OS</span>
        </div>
        <div
          style={{
            marginTop: '8px',
            fontFamily: "'Inter', sans-serif",
            fontSize: '11px',
            fontWeight: 400,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--color-text-muted)',
          }}
        >
          Internal Operating System
        </div>
      </div>
    )
  }

  // Compact — sidebar variant
  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: '13px',
        fontWeight: 700,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: 'var(--color-text)',
        userSelect: 'none',
        lineHeight: 1,
      }}
    >
      <span style={{ color: 'var(--color-accent)' }}>EL</span>
      {' '}
      <span>SCORE</span>
      {' '}
      <span style={{ color: 'var(--color-accent)' }}>OS</span>
    </div>
  )
}

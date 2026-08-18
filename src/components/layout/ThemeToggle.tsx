'use client'

import * as React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full hover:bg-surface-3 transition-colors text-text-muted hover:text-text cursor-pointer outline-none focus:ring-2 focus:ring-accent-ring"
      aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {theme === 'dark' ? (
        <Sun size={18} className="text-warning animate-scale-up" />
      ) : (
        <Moon size={18} className="text-accent animate-scale-up" />
      )}
    </button>
  )
}

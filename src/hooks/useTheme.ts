'use client'

import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    // Get initial theme from DOM/localStorage
    const isDark = document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark'
    const activeTheme = isDark ? 'dark' : 'light'
    
    // Set initial class in case it was only in localStorage
    if (activeTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    
    const handle = requestAnimationFrame(() => {
      setTheme(activeTheme)
    })
    return () => cancelAnimationFrame(handle)
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  return { theme, toggleTheme, setTheme }
}

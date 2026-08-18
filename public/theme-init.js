/**
 * theme-init.js
 * Runs before React hydration via next/script strategy="beforeInteractive".
 * Reads localStorage and applies the theme class to <html> before paint,
 * preventing flash of unstyled content (FOUC).
 * No React, no window checks — runs in the browser only.
 */
;(function () {
  try {
    var saved = localStorage.getItem('theme')
    var theme = saved === 'light' ? 'light' : 'dark'
    if (theme === 'light') {
      document.documentElement.classList.add('light')
    } else {
      document.documentElement.classList.remove('light')
    }
  } catch {
    // localStorage not available (e.g. incognito strict mode) — default to dark
  }
})()

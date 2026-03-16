'use client'

import { useState, useEffect } from 'react'

export function useDarkMode() {
  // Default to true (dark) since the design is dark-first
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    // Default to dark unless user explicitly set light
    const shouldBeDark = stored ? stored === 'dark' : prefersDark !== false
    setIsDark(shouldBeDark)
    document.documentElement.classList.toggle('dark', shouldBeDark)
  }, [])

  const toggle = () => {
    setIsDark((prev) => {
      const next = !prev
      localStorage.setItem('theme', next ? 'dark' : 'light')
      document.documentElement.classList.toggle('dark', next)
      return next
    })
  }

  return { isDark, toggle }
}

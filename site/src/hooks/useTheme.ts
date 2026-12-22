import { useCallback, useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

const systemTheme = (): Theme => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
const stored = (): Theme | null => {
  try { const t = localStorage.getItem('theme'); return t === 'dark' || t === 'light' ? t : null } catch { return null }
}

/** Light/dark theme: follows the OS until the visitor chooses; the choice is remembered. */
export function useTheme() {
  // the inline script in index.html has already set the class before React runs
  const [theme, setTheme] = useState<Theme>(() => (typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if (!stored()) setTheme(systemTheme()) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem('theme', next) } catch { /* storage unavailable */ }
      return next
    })
  }, [])

  return { theme, toggle }
}

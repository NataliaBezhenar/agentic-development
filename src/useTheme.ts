import { useCallback, useEffect, useState } from 'react'
import { subscribeToMediaQuery } from './subscribeMediaQuery'
import { DARK_MEDIA_QUERY, resolveTheme, THEME_STORAGE_KEY } from './themeConfig'

export type Theme = 'light' | 'dark'

function readSavedValue(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    return null
  }
}

function readSystemDark(): boolean | null {
  return window.matchMedia ? window.matchMedia(DARK_MEDIA_QUERY).matches : null
}

function apply(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export function useTheme() {
  // The inline script in index.html has already set the class before first paint.
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )
  const [hasSaved, setHasSaved] = useState(() => resolveTheme(readSavedValue(), null).saved)

  // Until a choice is saved, follow the system theme live.
  useEffect(() => {
    if (hasSaved || !window.matchMedia) return
    const mq = window.matchMedia(DARK_MEDIA_QUERY)
    const onChange = (e: { matches: boolean }) => {
      const next: Theme = e.matches ? 'dark' : 'light'
      apply(next)
      setTheme(next)
    }
    return subscribeToMediaQuery(mq, onChange)
  }, [hasSaved])

  // Keep tabs in sync: a choice saved, changed or cleared in another tab applies here too.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== THEME_STORAGE_KEY) return
      const { dark, saved } = resolveTheme(readSavedValue(), readSystemDark())
      const next: Theme = dark ? 'dark' : 'light'
      apply(next)
      setTheme(next)
      setHasSaved(saved)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    apply(next)
    setTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
      // Only a persisted choice stops system following; if storage is blocked, keep following.
      setHasSaved(true)
    } catch {
      // Storage unavailable: the choice applies for this page view only.
    }
  }, [theme])

  return { theme, toggleTheme }
}

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ThemeContext } from './theme-context'
import type { ThemePreference } from './theme-context'

const THEME_STORAGE_KEY = 'investor-theme'

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

function getInitialTheme(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemePreference(saved) ? saved : 'system'
  } catch {
    // Storage is optional; use system preference as fallback.
    return 'system'
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // 1. Всегда 'system' на сервере и клиенте — гидратация совпадает
  const [theme, setThemeState] = useState<ThemePreference>('system')

  // 2. После монтирования подхватываем сохранённую тему
  useEffect(() => {
    const saved = getInitialTheme()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved !== 'system') setThemeState(saved)
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)

      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    }

    apply()

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Storage is optional; theme still works for the current session.
    }

    media.addEventListener('change', apply)

    return () => {
      media.removeEventListener('change', apply)
    }
  }, [theme])

  const value = useMemo(() => {
    const updateTheme = (next: ThemePreference) => {
      setThemeState(next)
    }

    return {
      theme,
      setTheme: updateTheme,
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export type { ThemePreference } from './theme-context'
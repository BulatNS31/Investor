
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import type { NavSection } from '../navigation/nav.config'
import { Sidebar } from './Sidebar'
import { SkyBackground } from './SkyBackground'
import { ThemeToggle } from '../theme/ThemeToggle'

const SIDEBAR_STORAGE_KEY = 'investor-sidebar-collapsed'

function getInitialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    // При недоступном localStorage используем развёрнутую панель.
    return false
  }
}

export function AppShell({ nav, variant = 'site', children }: {
  nav: NavSection[]
  variant?: 'site' | 'admin'
  children?: ReactNode
}) {
  const [collapsed, setCollapsed] = useState(getInitialCollapsed)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed))
    } catch {
      // Настройка продолжает работать в рамках текущей сессии.
    }
  }, [collapsed])

  useEffect(() => {
    if (!drawerOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const timer = window.setTimeout(() => {
      const focusable = drawerRef.current?.querySelector<HTMLElement>(
        'a, button, input, [tabindex]:not([tabindex="-1"])',
      )
      focusable?.focus()
    }, 0)

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
        burgerRef.current?.focus()
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const items = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a, button, input, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => !element.hasAttribute('disabled'))

        if (!items.length) return

        const first = items[0]
        const last = items[items.length - 1]

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKey)

    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [drawerOpen])

  const toggleCollapsed = () => {
    setCollapsed((current) => !current)
  }

  const closeDrawer = () => {
    setDrawerOpen(false)
    window.setTimeout(() => burgerRef.current?.focus(), 0)
  }

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      <SkyBackground />
      <a className="skip-link" href="#main-content">К содержимому</a>

      <div className="hidden lg:block">
        <div
          className="fixed left-3 top-3 z-30"
          style={{ width: collapsed ? 76 : 280 }}
        >
          <Sidebar
            nav={nav}
            variant={variant}
            collapsed={collapsed}
            onCollapse={toggleCollapsed}
          />
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#050b1f]/45"
            aria-label="Закрыть меню"
            onClick={closeDrawer}
          />

          <div
            ref={drawerRef}
            className="absolute left-3 top-3 h-[calc(100vh-24px)] w-[280px] max-w-[calc(100vw-24px)]"
            role="dialog"
            aria-modal="true"
            aria-label="Меню навигации"
          >
            <Sidebar
              nav={nav}
              variant={variant}
              collapsed={false}
              onCollapse={() => undefined}
              mobile
              onNavigate={closeDrawer}
            />

            <button
              type="button"
              className="glass-pill absolute right-3 top-3 flex size-9 items-center justify-center rounded-full"
              aria-label="Закрыть меню"
              onClick={closeDrawer}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className={`relative min-h-screen ${collapsed ? 'lg:pl-[100px]' : 'lg:pl-[304px]'}`}>
        <header className="sticky top-3 z-20 mx-3 flex h-12 items-center justify-between lg:ml-0 lg:mr-4">
          <button
            ref={burgerRef}
            type="button"
            className="glass-pill flex size-11 items-center justify-center rounded-full lg:hidden"
            aria-label="Открыть меню"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto min-h-[calc(100vh-60px)] max-w-[1200px] px-3 pb-5 pt-5 sm:px-5 lg:px-6"
        >
          {children}

          <footer className="glass mt-8 rounded-2xl px-5 py-4 text-sm text-[var(--text-secondary)]">
            Материалы носят информационный характер и не являются инвестиционной рекомендацией
          </footer>
        </main>
      </div>
    </div>
  )
}

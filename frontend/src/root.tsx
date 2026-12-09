import { useEffect, type ReactNode } from 'react'
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
} from 'react-router'
import { ThemeProvider } from './app/theme/ThemeProvider'
import './index.css'

const initialPreferencesScript = `
try {
  var saved = localStorage.getItem('investor-theme');
  var theme = saved === 'light' || saved === 'dark'
    ? saved
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  if (localStorage.getItem('investor-cookie-notice') === 'dismissed') {
    document.documentElement.setAttribute('data-cookie-dismissed', '');
  }
} catch (_) {}
`

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: initialPreferencesScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function Root() {
  return (
    <ThemeProvider>
      <Outlet />
    </ThemeProvider>
  )
}

export function HydrateFallback() {
  return <main className="min-h-screen" aria-label="Загрузка страницы" />
}

export function ErrorBoundary() {
  const error = useRouteError()
  const status = isRouteErrorResponse(error) ? error.status : 500
  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Неизвестная ошибка'

  useEffect(() => {
    if (status === 404) document.title = 'Страница не найдена — Investor'
  }, [status])

  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-3xl font-bold">{status === 404 ? 'Страница не найдена' : 'Не удалось загрузить страницу'}</h1>
      <p className="mt-4 text-[var(--text-secondary)]">{message}</p>
      <a className="mt-6 inline-block text-[var(--accent)] underline" href="/">На главную</a>
    </main>
  )
}

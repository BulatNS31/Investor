import { useState } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'

export function CookieNotice() {
  const [visible, setVisible] = useState(true)

  const dismiss = () => {
    document.documentElement.setAttribute('data-cookie-dismissed', '')
    try {
      localStorage.setItem('investor-cookie-notice', 'dismissed')
    } catch {
      // The notice remains dismissed for the current page view if storage is unavailable.
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <aside className="cookie-notice glass relative mt-2 rounded-2xl p-4 pr-12 text-sm text-[var(--text-secondary)]">
      <button
        type="button"
        className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--accent-soft)]"
        aria-label="Закрыть уведомление"
        onClick={dismiss}
      >
        <X size={18} aria-hidden="true" />
      </button>
      <p>
        Мы используем cookie для работы сайта и сохранения ваших настроек (например, темы).
        Продолжая пользоваться сайтом, вы соглашаетесь с этим.
      </p>
      <Link to="/about/cookies" className="mt-2 inline-flex font-semibold text-[var(--accent)] hover:underline">
        Подробнее
      </Link>
    </aside>
  )
}

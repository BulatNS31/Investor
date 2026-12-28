import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { request } from '../../shared/api/client'
import { ApiError } from '../../shared/api/errors'

export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'Вход в администрирование — Investor', description: 'Вход в панель администрирования.', path: '/admin/login', noindex: true })
}

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await request('/api/v1/auth/login/', {
        method: 'POST',
        body: { username, password },
        retryAuth: false,
      })
      navigate('/admin', { replace: true })
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось выполнить вход')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="glass mx-auto max-w-lg rounded-2xl p-6">
      <h1 className="text-2xl font-bold">Вход в администрирование</h1>
      <form className="mt-5 space-y-4" onSubmit={submit}>
        <label className="block text-sm">
          <span className="mb-1.5 block text-[var(--text-secondary)]">Имя пользователя</span>
          <input
            required
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="glass h-11 w-full rounded-xl px-3 outline-none"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-[var(--text-secondary)]">Пароль</span>
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="glass h-11 w-full rounded-xl px-3 outline-none"
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text-on-accent)] disabled:opacity-60"
        >
          {loading ? 'Вход…' : 'Войти'}
        </button>
      </form>
    </section>
  )
}

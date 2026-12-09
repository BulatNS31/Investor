import { emptyClientLoader, seoMeta } from '../../shared/lib/seo'

export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'Вход в администрирование — Investor', description: 'Вход в панель администрирования.', path: '/admin/login', noindex: true })
}

export default function AdminLoginPage() {
  return (
    <section className="glass mx-auto max-w-lg rounded-2xl p-6">
      <h1 className="text-2xl font-bold">Вход в администрирование</h1>
      <p className="mt-3 text-[var(--text-secondary)]">Форма авторизации будет реализована на следующем этапе.</p>
    </section>
  )
}

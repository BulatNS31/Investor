import { seoMeta } from '../../shared/lib/seo'

export function meta() {
  return seoMeta({ title: 'Администрирование — Investor', description: 'Панель администрирования Investor.', path: '/admin', noindex: true })
}

export default function AdminIndexPage() {
  return (
    <section className="glass rounded-2xl p-6">
      <h1 className="text-3xl font-bold">Панель управления</h1>
      <p className="mt-3 text-[var(--text-secondary)]">Административные функции будут реализованы на следующем этапе.</p>
    </section>
  )
}

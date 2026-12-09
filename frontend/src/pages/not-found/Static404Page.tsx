import { Link } from 'react-router'
import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({
    title: 'Страница не найдена — Investor',
    description: 'Запрошенная страница не найдена.',
    path: '/404',
    noindex: true,
  })
}

export function ErrorBoundary() {
  return <Static404Page />
}

export default function Static404Page() {
  return (
    <section className="glass rounded-3xl p-8">
      <h1 className="text-3xl font-bold">Страница не найдена</h1>
      <p className="mt-3 text-[var(--text-secondary)]">Проверьте адрес или вернитесь на главную.</p>
      <Link to="/" className="mt-5 inline-block text-[var(--accent)] underline">На главную</Link>
    </section>
  )
}

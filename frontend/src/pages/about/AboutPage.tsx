import { Link } from 'react-router'
import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'О платформе — Investor', description: 'Информация о платформе Investor.', path: '/about' })
}

export default function AboutPage() {
  return (
    <StaticPage title="О платформе">
      <p>Investor — информационно-аналитическая платформа о российских компаниях, отраслях и экономике.</p>
      <nav aria-label="Информация о проекте" className="flex flex-wrap gap-4">
        <Link className="text-[var(--accent)] underline" to="/about/sources">Источники данных</Link>
        <Link className="text-[var(--accent)] underline" to="/about/methodology">Методология</Link>
        <Link className="text-[var(--accent)] underline" to="/about/contacts">Контакты</Link>
      </nav>
    </StaticPage>
  )
}

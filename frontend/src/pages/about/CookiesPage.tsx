import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'Cookie — Investor', description: 'Информация об использовании cookie на платформе Investor.', path: '/about/cookies' })
}

export default function CookiesPage() {
  return <StaticPage title="Cookie"><p>TODO: юридическая проверка.</p></StaticPage>
}

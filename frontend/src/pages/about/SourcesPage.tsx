import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'Источники данных — Investor', description: 'Информация об источниках данных платформы.', path: '/about/sources' })
}

export default function SourcesPage() {
  return <StaticPage title="Источники данных"><p>Сведения об источниках будут опубликованы вместе с соответствующими данными.</p></StaticPage>
}

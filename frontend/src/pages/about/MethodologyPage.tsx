import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'Методология — Investor', description: 'Методологические материалы платформы Investor.', path: '/about/methodology' })
}

export default function MethodologyPage() {
  return <StaticPage title="Методология"><p>Методологические материалы будут добавлены по мере подготовки описания расчётов и представления данных.</p></StaticPage>
}

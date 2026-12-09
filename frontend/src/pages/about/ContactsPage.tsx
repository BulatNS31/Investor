import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({ title: 'Контакты — Investor', description: 'Контактная информация платформы Investor.', path: '/about/contacts' })
}

export default function ContactsPage() {
  return <StaticPage title="Контакты"><p>Контактная информация будет опубликована после её подтверждения.</p></StaticPage>
}

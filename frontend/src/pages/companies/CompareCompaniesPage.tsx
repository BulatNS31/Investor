import { Link, useLoaderData } from 'react-router'
import type { Route } from '../../+types/pages/companies/CompareCompaniesPage'
import { getCompany, type Company } from '../../features/companies/api/companies.api'
import { seoMeta } from '../../shared/lib/seo'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type CompareData = { companies: Company[]; truncated: boolean }

export async function clientLoader({ request }: Route.ClientLoaderArgs): Promise<CompareData> {
  const slugs = new URL(request.url).searchParams.get('c')?.split(',').map((slug) => slug.trim()).filter(Boolean) ?? []
  const selected = [...new Set(slugs)]
  const truncated = selected.length > 4
  const companies = await Promise.all(selected.slice(0, 4).map(getCompany))
  return { companies, truncated }
}

export function meta() {
  return seoMeta({ title: 'Сравнение компаний — Investor', description: 'Сравнение справочных данных компаний.', path: '/companies/compare', noindex: true })
}

export function HydrateFallback() {
  return <p className="glass rounded-2xl p-5" role="status">Загрузка компаний…</p>
}

export default function CompareCompaniesPage() {
  const { companies, truncated } = useLoaderData<typeof clientLoader>()
  const fields: Array<{ label: string; value: (company: Company) => string | null }> = [
    { label: 'Краткое название', value: (company) => company.short_name },
    { label: 'Отрасли', value: (company) => company.industries.map(({ name }) => name).join(', ') || null },
    { label: 'ИНН', value: (company) => company.inn },
    { label: 'ОГРН', value: (company) => company.ogrn },
    { label: 'Юридический адрес', value: (company) => company.legal_address },
    { label: 'Штаб-квартира', value: (company) => company.headquarters },
    { label: 'Дата основания', value: (company) => company.founded_at },
    { label: 'Сайт', value: (company) => company.website },
  ]
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Сравнение компаний</h1>
      {truncated && <p role="status" className="rounded-xl border border-amber-500 p-3">Можно сравнить не более четырёх компаний. Показаны первые четыре.</p>}
      {companies.length < 2 && <p className="glass rounded-xl p-4 text-[var(--text-secondary)]">Добавьте не менее двух компаний для сравнения.</p>}
      {companies.length > 0 && (
        <div className="overflow-x-auto glass rounded-2xl">
          <table className="min-w-full text-left text-sm">
            <thead><tr><th className="p-3">Параметр</th>{companies.map((company) => <th className="min-w-48 p-3" key={company.id}>{company.name}</th>)}</tr></thead>
            <tbody>{fields.map(({ label, value }) => <tr className="border-t border-[var(--glass-border)]" key={label}><th className="p-3 font-medium">{label}</th>{companies.map((company) => <td className="p-3" key={company.id}>{value(company) || '—'}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <Link
        className="glass-pill inline-block rounded-full px-4 py-2"
        to={companies.length ? `/companies?c=${companies.map(({ slug }) => encodeURIComponent(slug)).join(',')}` : '/companies'}
      >Добавить компанию</Link>
    </div>
  )
}

export function ErrorBoundary() {
  return <RouteFailure />
}

import { useId } from 'react'
import type { KeyboardEvent } from 'react'
import { useLoaderData, useSearchParams, Link } from 'react-router'
import type { Route } from '../../../.react-router/types/src/pages/companies/+types/CompanyDetailPage'
import { getCompany, type Company } from '../../features/companies/api/companies.api'
import { ApiError } from '../../shared/api/errors'
import { seoMeta } from '../../shared/lib/seo'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type CompanyData = { company: Company }
type Tab = 'overview' | 'finance' | 'production' | 'history'

const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'overview', label: 'Обзор' },
  { id: 'finance', label: 'Финансы' },
  { id: 'production', label: 'Производство' },
  { id: 'history', label: 'История' },
]

async function loadCompany(slug: string | undefined): Promise<CompanyData> {
  if (!slug) throw new Response('Company not found', { status: 404 })
  try {
    return { company: await getCompany(slug) }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Response('Company not found', { status: 404 })
    }
    throw error
  }
}

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  return loadCompany(params.slug)
}

export function meta({ data }: Route.MetaArgs) {
  const company = data?.company
  const path = `/companies/${encodeURIComponent(company?.slug ?? '')}`
  return seoMeta({
    title: company ? `${company.name} — Investor` : 'Компания — Investor',
    description: company?.description || `Справочная информация о компании ${company?.name ?? ''}.`,
    path,
    jsonLd: company ? {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: company.name,
      url: import.meta.env.VITE_SITE_URL
        ? new URL(path, import.meta.env.VITE_SITE_URL).toString()
        : path,
      ...(company.description ? { description: company.description } : {}),
      ...(company.logo ? { logo: company.logo } : {}),
      ...(company.website ? { sameAs: [company.website] } : {}),
    } : undefined,
  })
}

export default function CompanyDetailPage() {
  const { company } = useLoaderData<typeof clientLoader>()
  const [searchParams, setSearchParams] = useSearchParams()
  const tablistId = useId()
  const activeTab = (tabs.some(({ id }) => id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview') as Tab

  function selectTab(tab: Tab) {
    const next = new URLSearchParams(searchParams)
    if (tab === 'overview') next.delete('tab')
    else next.set('tab', tab)
    setSearchParams(next, { preventScrollReset: true })
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = tabs.findIndex(({ id }) => id === activeTab)
    const nextIndex = event.key === 'ArrowRight'
      ? (currentIndex + 1) % tabs.length
      : event.key === 'ArrowLeft'
        ? (currentIndex - 1 + tabs.length) % tabs.length
        : -1
    if (nextIndex < 0) return
    event.preventDefault()
    selectTab(tabs[nextIndex].id)
    document.getElementById(`${tablistId}-${tabs[nextIndex].id}`)?.focus()
  }

  return (
    <article className="space-y-6">
      <header className="glass flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center">
        {company.logo && <img className="size-20 rounded-2xl object-contain" src={company.logo} alt="" />}
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{company.name}</h1>
          {company.short_name && <p className="mt-1 text-[var(--text-secondary)]">{company.short_name}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {company.industries.map((industry) => (
              <Link key={industry.id} className="glass-pill rounded-full px-3 py-1.5 text-sm" to={`/companies?industry=${encodeURIComponent(industry.slug)}`}>{industry.name}</Link>
            ))}
          </div>
        </div>
      </header>

      <div role="tablist" aria-label="Информация о компании" className="flex flex-wrap gap-2">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            id={`${tablistId}-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`${tablistId}-panel`}
            tabIndex={activeTab === id ? 0 : -1}
            className={`glass-pill rounded-full px-4 py-2 ${activeTab === id ? 'font-bold text-[var(--accent)]' : ''}`}
            onClick={() => selectTab(id)}
            onKeyDown={onTabKeyDown}
          >{label}</button>
        ))}
      </div>

      <section id={`${tablistId}-panel`} role="tabpanel" aria-labelledby={`${tablistId}-${activeTab}`} tabIndex={0} className="glass rounded-2xl p-6">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Обзор</h2>
            <p className="whitespace-pre-line text-[var(--text-secondary)]">{company.description || 'Описание компании не добавлено.'}</p>
            {company.website && <p><a className="text-[var(--accent)] underline" href={company.website} rel="noreferrer" target="_blank">Официальный сайт</a></p>}
          </div>
        )}
        {activeTab === 'finance' && <PanelEmpty title="Финансовые показатели" />}
        {activeTab === 'production' && <PanelEmpty title="Производственные показатели" />}
        {activeTab === 'history' && (
          <div>
            <h2 className="text-xl font-semibold">История</h2>
            <p className="mt-3 whitespace-pre-line text-[var(--text-secondary)]">{company.history || 'История компании не добавлена.'}</p>
          </div>
        )}
      </section>
    </article>
  )
}

function PanelEmpty({ title }: { title: string }) {
  return <div><h2 className="text-xl font-semibold">{title}</h2><p className="mt-3 text-[var(--text-secondary)]">Данные появятся позже.</p></div>
}

export function ErrorBoundary() {
  return <RouteFailure />
}

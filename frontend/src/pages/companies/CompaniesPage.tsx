import { Form, Link, useLoaderData, useSearchParams } from 'react-router'
import type { Route } from '../../+types/pages/companies/CompaniesPage'
import { getCompanies, type CompanyPage } from '../../features/companies/api/companies.api'
import { listIndustries } from '../../features/industries/api/industries.api'
import type { Industry } from '../../features/companies/api/companies.api'
import { seoMeta } from '../../shared/lib/seo'
import { GlassCard } from '../../app/layouts/ui'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type CompaniesData = { page: CompanyPage; industries: Industry[] }

async function loadCompanies(request: Request): Promise<CompaniesData> {
  const url = new URL(request.url)
  const pageNumber = Number(url.searchParams.get('page') || 1)
  const [page, industries] = await Promise.all([
    getCompanies({
      search: url.searchParams.get('q') || undefined,
      industry: url.searchParams.get('industry') || undefined,
      page: Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1,
    }),
    listIndustries(),
  ])
  return { page, industries }
}

export function loader({ request }: Route.LoaderArgs) {
  return loadCompanies(request)
}

export function clientLoader({ request }: Route.ClientLoaderArgs) {
  return loadCompanies(request)
}

export function meta({ location }: Route.MetaArgs) {
  const params = new URLSearchParams(location.search)
  const page = Number(params.get('page') || 1)
  return seoMeta({
    title: 'Компании — Investor',
    description: 'Каталог компаний и отраслей.',
    path: '/companies',
    noindex: Boolean(params.get('q')) || page > 1,
  })
}

function pageUrl(page: number, q: string, industry: string): string {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (industry) params.set('industry', industry)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return `/companies${query ? `?${query}` : ''}`
}

export default function CompaniesPage() {
  const { page, industries } = useLoaderData<typeof loader>()
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const industrySlug = searchParams.get('industry') ?? ''
  const currentPage = Number(searchParams.get('page') || 1)
  const compareSlugs = [...new Set((searchParams.get('c') ?? '').split(',').filter(Boolean))].slice(0, 4)
  const selectedIndustry = industries.find((industry) => industry.slug === industrySlug)
  const getPageUrl = (pageNumber: number, industry: string) => {
    const url = new URL(pageUrl(pageNumber, q, industry), 'http://local.invalid')
    if (compareSlugs.length) url.searchParams.set('c', compareSlugs.join(','))
    return `${url.pathname}${url.search}`
  }
  const compareUrl = (slug: string) => {
    const selected = compareSlugs.includes(slug)
      ? compareSlugs
      : [...compareSlugs, slug].slice(0, 4)
    return `/companies/compare?c=${selected.map(encodeURIComponent).join(',')}`
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold sm:text-4xl">Компании</h1>
      <Form method="get" role="search" className="glass flex flex-wrap gap-3 rounded-2xl p-4">
        <label className="sr-only" htmlFor="company-search">Поиск компаний</label>
        <input id="company-search" name="q" defaultValue={q} className="glass-pill min-w-[180px] flex-1 rounded-full px-4 py-2" placeholder="Название, ИНН или ОГРН" />
        {industrySlug && <input type="hidden" name="industry" value={industrySlug} />}
        {compareSlugs.length > 0 && <input type="hidden" name="c" value={compareSlugs.join(',')} />}
        <button className="rounded-full bg-[var(--accent)] px-5 py-2 font-semibold text-[var(--text-on-accent)]" type="submit">Искать</button>
      </Form>
      {selectedIndustry && (
        <GlassCard title={selectedIndustry.name}>
          <p className="text-[var(--text-secondary)]">{selectedIndustry.description || 'Описание отрасли не добавлено.'}</p>
        </GlassCard>
      )}
      <nav aria-label="Фильтр по отраслям" className="flex flex-wrap gap-2">
        <Link className={`glass-pill rounded-full px-3 py-2 text-sm ${!industrySlug ? 'font-bold' : ''}`} to={getPageUrl(1, '')}>Все отрасли</Link>
        {industries.map((item) => (
          <Link key={item.id} className={`glass-pill rounded-full px-3 py-2 text-sm ${industrySlug === item.slug ? 'font-bold' : ''}`} to={getPageUrl(1, item.slug)}>{item.name}</Link>
        ))}
      </nav>
      {page.results.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {page.results.map((company) => (
            <li className="glass rounded-2xl p-5" key={company.id}>
              <Link to={`/companies/${encodeURIComponent(company.slug)}`} className="text-xl font-semibold hover:text-[var(--accent)]">{company.name}</Link>
              {company.primary_industry && <p className="mt-2 text-sm text-[var(--text-secondary)]">{company.primary_industry.name}</p>}
              {company.short_name && <p className="mt-1 text-sm">{company.short_name}</p>}
              {compareSlugs.length >= 4 && !compareSlugs.includes(company.slug)
                ? <span className="mt-4 inline-block text-sm text-[var(--text-secondary)]">Лимит сравнения — 4 компании</span>
                : <Link className="mt-4 inline-block text-sm text-[var(--accent)]" to={compareUrl(company.slug)}>{compareSlugs.includes(company.slug) ? 'В сравнении' : 'Добавить к сравнению'}</Link>}
            </li>
          ))}
        </ul>
      ) : <p className="glass rounded-2xl p-5 text-[var(--text-secondary)]">Компании не найдены.</p>}
      <nav className="flex justify-between" aria-label="Страницы каталога">
        {page.previous ? <Link className="glass-pill rounded-full px-4 py-2" to={getPageUrl(Math.max(1, currentPage - 1), industrySlug)}>← Назад</Link> : <span />}
        {page.next && <Link className="glass-pill rounded-full px-4 py-2" to={getPageUrl(currentPage + 1, industrySlug)}>Далее →</Link>}
      </nav>
    </div>
  )
}

export function ErrorBoundary() {
  return <RouteFailure />
}

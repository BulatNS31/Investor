import { Form, Link, useLoaderData, useSearchParams } from 'react-router'
import type { Route } from '../../+types/pages/search/SearchPage'
import { getArticles, type ArticleListItem } from '../../features/articles/api/articles.api'
import { getCompanies, type CompanyListItem } from '../../features/companies/api/companies.api'
import { seoMeta } from '../../shared/lib/seo'
import { GlassCard } from '../../app/layouts/ui'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type SearchData = {
  query: string
  companies: CompanyListItem[]
  articles: ArticleListItem[]
}

export async function clientLoader({ request }: Route.ClientLoaderArgs): Promise<SearchData> {
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? ''
  if (!query) return { query, companies: [], articles: [] }
  const [companies, articles] = await Promise.all([
    getCompanies({ search: query }),
    getArticles({ search: query }),
  ])
  return { query, companies: companies.results, articles: articles.results }
}

export function meta() {
  return seoMeta({ title: 'Поиск — Investor', description: 'Поиск по компаниям и публикациям.', path: '/search', noindex: true })
}

export function HydrateFallback() {
  return <p className="glass rounded-2xl p-5" role="status">Загрузка результатов поиска…</p>
}

export default function SearchPage() {
  const { query, companies, articles } = useLoaderData<typeof clientLoader>()
  const [params] = useSearchParams()
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Поиск</h1>
      <Form method="get" role="search" className="glass flex gap-3 rounded-2xl p-4">
        <label className="sr-only" htmlFor="global-search">Поиск</label>
        <input id="global-search" name="q" defaultValue={params.get('q') ?? ''} className="glass-pill min-w-0 flex-1 rounded-full px-4 py-2" placeholder="Компания или публикация" />
        <button type="submit" className="rounded-full bg-[var(--accent)] px-5 py-2 font-semibold text-[var(--text-on-accent)]">Найти</button>
      </Form>
      {!query && <GlassCard><p className="text-[var(--text-secondary)]">Введите запрос для поиска.</p></GlassCard>}
      {query && (
        <>
          <section aria-labelledby="search-companies">
            <h2 id="search-companies" className="mb-3 text-xl font-semibold">Компании</h2>
            {companies.length ? <ul className="space-y-2">{companies.map((company) => <li key={company.id}><Link className="glass block rounded-xl p-4 hover:text-[var(--accent)]" to={`/companies/${encodeURIComponent(company.slug)}`}>{company.name}</Link></li>)}</ul> : <p className="text-[var(--text-secondary)]">Компании не найдены.</p>}
          </section>
          <section aria-labelledby="search-articles">
            <h2 id="search-articles" className="mb-3 text-xl font-semibold">Статьи</h2>
            {articles.length ? <ul className="space-y-2">{articles.map((article) => <li key={article.id}><Link className="glass block rounded-xl p-4 hover:text-[var(--accent)]" to={`/articles/${encodeURIComponent(article.slug)}`}>{article.title}</Link></li>)}</ul> : <p className="text-[var(--text-secondary)]">Публикации не найдены.</p>}
          </section>
        </>
      )}
    </div>
  )
}

export function ErrorBoundary() {
  return <RouteFailure />
}

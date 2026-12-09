import { Form, Link, useLoaderData } from 'react-router'
import { getArticles } from '../../features/articles/api/articles.api'
import type { ArticleListItem } from '../../features/articles/api/articles.api'
import { getCompanies } from '../../features/companies/api/companies.api'
import type { CompanyListItem } from '../../features/companies/api/companies.api'
import { listIndustries } from '../../features/industries/api/industries.api'
import type { Industry } from '../../features/companies/api/companies.api'
import { seoMeta } from '../../shared/lib/seo'
import { GlassCard } from '../../app/layouts/ui'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type HomeData = {
  companies: CompanyListItem[]
  articles: ArticleListItem[]
  industries: Industry[]
}

async function loadHome(): Promise<HomeData> {
  const [companies, articles, industries] = await Promise.all([
    getCompanies(),
    getArticles(),
    listIndustries(),
  ])
  return {
    companies: companies.results.slice(0, 6),
    articles: articles.results.slice(0, 4),
    industries,
  }
}

export function loader() {
  return loadHome()
}

export function clientLoader() {
  return loadHome()
}

export function meta() {
  return seoMeta({
    title: 'Investor — компании и экономика',
    description: 'Справочная информация о компаниях, отраслях и экономике.',
    path: '/',
  })
}

export default function HomePage() {
  const { companies, articles, industries } = useLoaderData<typeof loader>()
  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent)]">Investor</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">
          Компании и экономика в одном месте
        </h1>
        <p className="mt-4 max-w-2xl text-[var(--text-secondary)]">
          Изучайте каталоги компаний, отраслей и доступные аналитические публикации.
        </p>
        <Form action="/search" method="get" role="search" className="mt-6 flex max-w-xl gap-2">
          <label className="sr-only" htmlFor="home-search">Поиск по сайту</label>
          <input id="home-search" name="q" className="glass-pill min-w-0 flex-1 rounded-full px-4 py-3" placeholder="Компания или публикация" />
          <button className="rounded-full bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--text-on-accent)]" type="submit">Найти</button>
        </Form>
      </section>

      <GlassCard title="Компании">
        {companies.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <li key={company.id}>
                <Link className="block rounded-xl border border-[var(--glass-border)] p-4 hover:bg-[var(--accent-soft)]" to={`/companies/${encodeURIComponent(company.slug)}`}>
                  <span className="font-semibold">{company.name}</span>
                  {company.primary_industry && <span className="mt-1 block text-sm text-[var(--text-secondary)]">{company.primary_industry.name}</span>}
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-[var(--text-secondary)]">Компании пока не добавлены.</p>}
        <Link className="mt-4 inline-block text-[var(--accent)]" to="/companies">Все компании →</Link>
      </GlassCard>

      <GlassCard title="Свежие публикации">
        {articles.length ? (
          <ul className="space-y-3">
            {articles.map((article) => (
              <li key={article.id}>
                <Link className="font-semibold hover:text-[var(--accent)]" to={`/articles/${encodeURIComponent(article.slug)}`}>{article.title}</Link>
                {article.excerpt && <p className="mt-1 text-sm text-[var(--text-secondary)]">{article.excerpt}</p>}
              </li>
            ))}
          </ul>
        ) : <p className="text-[var(--text-secondary)]">Публикаций пока нет.</p>}
        <Link className="mt-4 inline-block text-[var(--accent)]" to="/articles">Все публикации →</Link>
      </GlassCard>

      {industries.length > 0 && (
        <GlassCard title="Отрасли">
          <ul className="flex flex-wrap gap-2">
            {industries.map((industry) => (
              <li key={industry.id}>
                <Link className="glass-pill inline-flex rounded-full px-3 py-2 text-sm" to={`/companies?industry=${encodeURIComponent(industry.slug)}`}>{industry.name}</Link>
              </li>
            ))}
          </ul>
        </GlassCard>
      )}
    </div>
  )
}

export function ErrorBoundary() {
  return <RouteFailure />
}

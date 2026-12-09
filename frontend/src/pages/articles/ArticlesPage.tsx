import { Form, Link, useLoaderData, useSearchParams } from 'react-router'
import type { Route } from '../../+types/pages/articles/ArticlesPage'
import { getArticles, type ArticlePage } from '../../features/articles/api/articles.api'
import { seoMeta } from '../../shared/lib/seo'
import { formatDate } from '../../shared/lib/format'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type ArticlesData = { page: ArticlePage }

async function loadArticles(request: Request): Promise<ArticlesData> {
  const url = new URL(request.url)
  const page = Number(url.searchParams.get('page') || 1)
  return {
    page: await getArticles({
      search: url.searchParams.get('q') || undefined,
      page: Number.isInteger(page) && page > 0 ? page : 1,
    }),
  }
}

export function loader({ request }: Route.LoaderArgs) {
  return loadArticles(request)
}

export function clientLoader({ request }: Route.ClientLoaderArgs) {
  return loadArticles(request)
}

export function meta({ location }: Route.MetaArgs) {
  const params = new URLSearchParams(location.search)
  return seoMeta({
    title: 'Статьи — Investor',
    description: 'Аналитические публикации о компаниях и экономике.',
    path: '/articles',
    noindex: Boolean(params.get('q')) || Number(params.get('page') || 1) > 1,
  })
}

export default function ArticlesPage() {
  const { page } = useLoaderData<typeof loader>()
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const currentPage = Number(params.get('page') || 1)
  const href = (pageNumber: number) => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    if (pageNumber > 1) next.set('page', String(pageNumber))
    return `/articles${next.size ? `?${next}` : ''}`
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold sm:text-4xl">Статьи</h1>
      <Form method="get" role="search" className="glass flex gap-3 rounded-2xl p-4">
        <label className="sr-only" htmlFor="article-search">Поиск публикаций</label>
        <input id="article-search" name="q" defaultValue={q} className="glass-pill min-w-0 flex-1 rounded-full px-4 py-2" placeholder="Поиск по публикациям" />
        <button className="rounded-full bg-[var(--accent)] px-5 py-2 font-semibold text-[var(--text-on-accent)]" type="submit">Найти</button>
      </Form>
      {page.results.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {page.results.map((article) => (
            <li className="glass rounded-2xl p-5" key={article.id}>
              {article.cover_image && <img src={article.cover_image} alt="" className="mb-4 aspect-[16/9] w-full rounded-xl object-cover" loading="lazy" />}
              <Link to={`/articles/${encodeURIComponent(article.slug)}`} className="text-xl font-semibold hover:text-[var(--accent)]">{article.title}</Link>
              {article.excerpt && <p className="mt-2 text-[var(--text-secondary)]">{article.excerpt}</p>}
              <p className="mt-3 text-sm text-[var(--text-secondary)]">{formatDate(article.published_at)}</p>
            </li>
          ))}
        </ul>
      ) : <p className="glass rounded-2xl p-5 text-[var(--text-secondary)]">Публикации не найдены.</p>}
      <nav className="flex justify-between" aria-label="Страницы публикаций">
        {page.previous ? <Link className="glass-pill rounded-full px-4 py-2" to={href(Math.max(1, currentPage - 1))}>← Назад</Link> : <span />}
        {page.next && <Link className="glass-pill rounded-full px-4 py-2" to={href(currentPage + 1)}>Далее →</Link>}
      </nav>
    </div>
  )
}

export function ErrorBoundary() {
  return <RouteFailure />
}

import DOMPurify from 'isomorphic-dompurify'
import { Link, useLoaderData } from 'react-router'
import type { Route } from '../../../.react-router/types/src/pages/articles/+types/ArticlePage'
import { getArticle, isPublished, type Article } from '../../features/articles/api/articles.api'
import { ApiError } from '../../shared/api/errors'
import { seoMeta } from '../../shared/lib/seo'
import { formatDate } from '../../shared/lib/format'
import { RouteFailure } from '../../shared/ui/RouteFailure'

type ArticleData = { article: Article }

async function loadArticle(slug: string | undefined): Promise<ArticleData> {
  if (!slug) throw new Response('Article not found', { status: 404 })
  try {
    const article = await getArticle(slug)
    if (!isPublished(article)) throw new Response('Article not found', { status: 404 })
    return { article }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new Response('Article not found', { status: 404 })
    }
    throw error
  }
}

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  return loadArticle(params.slug)
}

export function meta({ data }: Route.MetaArgs) {
  const article = data?.article
  const path = `/articles/${encodeURIComponent(article?.slug ?? '')}`
  const title = article?.seo_title || article?.title || 'Статья — Investor'
  const description = article?.seo_description || article?.excerpt || 'Аналитическая публикация Investor.'
  return seoMeta({
    title,
    description,
    path,
    image: article?.cover_image,
    jsonLd: article ? {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      datePublished: article.published_at,
      dateModified: article.updated_at,
      ...(article.cover_image ? { image: article.cover_image } : {}),
      ...(article.companies.length ? { about: article.companies.map(({ name, slug }) => ({ '@type': 'Organization', name, url: `/companies/${encodeURIComponent(slug)}` })) } : {}),
    } : undefined,
  })
}

export default function ArticlePage() {
  const { article } = useLoaderData<typeof clientLoader>()
  const safeContent = DOMPurify.sanitize(article.content ?? '')
  return (
    <article className="glass mx-auto max-w-4xl rounded-3xl p-5 sm:p-9">
      {article.cover_image && <img src={article.cover_image} alt="" className="mb-7 aspect-[16/9] w-full rounded-2xl object-cover" />}
      <header>
        <h1 className="text-3xl font-bold sm:text-5xl">{article.title}</h1>
        {article.excerpt && <p className="mt-4 text-lg text-[var(--text-secondary)]">{article.excerpt}</p>}
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          {formatDate(article.published_at)}
          {article.reading_time ? ` · ${article.reading_time} мин чтения` : ''}
        </p>
      </header>
      {article.industries.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {article.industries.map((industry) => <li key={industry.id}><Link className="glass-pill rounded-full px-3 py-1.5 text-sm" to={`/companies?industry=${encodeURIComponent(industry.slug)}`}>{industry.name}</Link></li>)}
        </ul>
      )}
      <div className="article-content prose mt-8 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: safeContent }} />
      {article.companies.length > 0 && (
        <section className="mt-8 border-t border-[var(--glass-border)] pt-5">
          <h2 className="text-lg font-semibold">Связанные компании</h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {article.companies.map((company) => <li key={company.id}><Link className="text-[var(--accent)] underline" to={`/companies/${encodeURIComponent(company.slug)}`}>{company.name}</Link></li>)}
          </ul>
        </section>
      )}
      {article.tags.length > 0 && <ul aria-label="Теги" className="mt-6 flex flex-wrap gap-2">{article.tags.map((tag) => <li key={tag.id} className="glass-pill rounded-full px-3 py-1 text-sm">{tag.name}</li>)}</ul>}
    </article>
  )
}

export function ErrorBoundary() {
  return <RouteFailure />
}

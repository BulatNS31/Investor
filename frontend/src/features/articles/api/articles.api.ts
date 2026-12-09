import { request, type Paginated } from '../../../shared/api/client'
import type { IndustrySummary } from '../../companies/api/companies.api'

export type ArticleStatus = {
  id: number
  name: string
  slug: string
}

export type ArticleListItem = {
  id: number
  title: string
  slug: string
  excerpt: string | null
  cover_image: string | null
  reading_time: number | null
  status: ArticleStatus | null
  published_at: string | null
  created_at: string
}

export type ArticleReference = {
  id: number
  name: string
  slug: string
}

export type Article = ArticleListItem & {
  content: string | null
  seo_title: string | null
  seo_description: string | null
  categories: Array<{ id: number; name: string; slug: string; description: string | null }>
  tags: Array<{ id: number; name: string; slug: string }>
  companies: ArticleReference[]
  industries: Array<IndustrySummary & {
    description: string | null
    companies_count: number
    created_at: string
    updated_at: string
  }>
  updated_at: string
}

export type ArticlePage = Paginated<ArticleListItem>

export async function getArticles(options: {
  search?: string
  page?: number
} = {}): Promise<ArticlePage> {
  return request<ArticlePage>('/api/v1/articles/', {
    query: { q: options.search, page: options.page },
  })
}

export function getArticle(slug: string): Promise<Article> {
  return request<Article>(`/api/v1/articles/${encodeURIComponent(slug)}/`)
}

export function publishedStatusSlug(): string {
  return import.meta.env.VITE_PUBLISHED_STATUS_SLUG || 'published'
}

export function isPublished(article: Article): boolean {
  return article.status?.slug === publishedStatusSlug()
}

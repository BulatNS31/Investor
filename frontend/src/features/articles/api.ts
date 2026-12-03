import { apiGet, unwrapList } from '../../shared/api/request'
import type { Company, Industry } from '../companies/api'

export type Article = {
  id: number
  slug: string
  title: string
  excerpt?: string
  content?: string
  published_at?: string
  companies?: Company[]
  industries?: Industry[]
}

export async function getArticles(): Promise<Article[]> {
  return unwrapList(await apiGet<Article[] | { results?: Article[] }>('/api/v1/articles/'))
}

export function getArticle(slug: string): Promise<Article> {
  return apiGet<Article>(`/api/v1/articles/${encodeURIComponent(slug)}/`)
}

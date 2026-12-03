import { apiGet, unwrapList } from '../../shared/api/request'

export type Industry = {
  id: number
  name: string
  slug: string
  description?: string
}

export type Company = {
  id: number
  name: string
  slug: string
  description?: string
  logo?: string | null
  website?: string | null
  inn?: string | null
  ogrn?: string | null
  primary_industry?: Industry | null
  industries?: Industry[]
  history?: string | null
}

export type CompanyPage = {
  results: Company[]
  count: number
  next: string | null
  previous: string | null
}

export type IndicatorGroup = 'finance' | 'production'
export type CompanyIndicator = {
  name: string
  unit: string
  value: number
  period: string
}

export async function getIndustries(): Promise<Industry[]> {
  const payload = await apiGet<Industry[] | { results?: Industry[] }>('/api/v1/industries/')
  return unwrapList(payload)
}

export async function getCompanies(options: {
  search?: string
  industry?: string
  page?: number
} = {}): Promise<CompanyPage> {
  const params = new URLSearchParams()
  if (options.search) params.set('search', options.search)
  if (options.industry) params.set('industry', options.industry)
  if (options.page) params.set('page', String(options.page))
  const query = params.size ? `?${params}` : ''
  const payload = await apiGet<Company[] | CompanyPage>(`/api/v1/companies/${query}`)
  const page = Array.isArray(payload)
    ? { results: payload, count: payload.length, next: null, previous: null }
    : { results: payload.results, count: payload.count, next: payload.next, previous: payload.previous }

  // TODO: заменить на серверный фильтр после поддержки параметра industry бэкендом.
  const results = options.industry
    ? page.results.filter((company) => company.primary_industry?.slug === options.industry)
    : page.results

  return { ...page, results, count: options.industry ? results.length : page.count }
}

export function getCompany(slug: string): Promise<Company> {
  return apiGet<Company>(`/api/v1/companies/${encodeURIComponent(slug)}/`)
}

export function getCompanyIndicators(slug: string, group: IndicatorGroup): Promise<CompanyIndicator[]> {
  return apiGet<CompanyIndicator[] | { results?: CompanyIndicator[] }>(
    `/api/v1/companies/${encodeURIComponent(slug)}/indicators/?group=${group}`,
  ).then(unwrapList).catch((error: unknown) => {
    if (error instanceof Error && /404|not found/i.test(error.message)) return []
    throw error
  })
}

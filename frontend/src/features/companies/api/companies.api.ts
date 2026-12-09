import { request, type Paginated } from '../../../shared/api/client'

export type IndustrySummary = {
  id: number
  name: string
  slug: string
}

export type Industry = IndustrySummary & {
  description: string | null
  companies_count: number
  created_at: string
  updated_at: string
}

export type CompanyListItem = {
  id: number
  name: string
  short_name: string | null
  slug: string
  logo: string | null
  website: string | null
  founded_at: string | null
  primary_industry: IndustrySummary | null
}

export type CompanyIndustry = IndustrySummary & {
  is_primary: boolean
}

export type Company = Omit<CompanyListItem, 'primary_industry'> & {
  description: string | null
  history: string | null
  inn: string | null
  ogrn: string | null
  legal_address: string | null
  headquarters: string | null
  industries: CompanyIndustry[]
  created_at: string
  updated_at: string
}

export type CompanyPage = Paginated<CompanyListItem>

export async function getCompanies(options: {
  search?: string
  industry?: string
  page?: number
} = {}): Promise<CompanyPage> {
  return request<CompanyPage>('/api/v1/companies/', { query: options })
}

export function getCompany(slug: string): Promise<Company> {
  return request<Company>(`/api/v1/companies/${encodeURIComponent(slug)}/`)
}

export function getIndustries(): Promise<Paginated<Industry> | Industry[]> {
  return request<Paginated<Industry> | Industry[]>('/api/v1/industries/')
}

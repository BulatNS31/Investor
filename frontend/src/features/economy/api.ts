import { apiGet, unwrapList } from '../../shared/api/request'
import { indicatorSlugs } from './config'

export type Source = {
  name: string
  url?: string
}

export type DataPoint = {
  date: string
  value: number
}

export type Indicator = {
  slug: string
  name: string
  description: string
  unit: string
  latest_value?: number
  change?: number
  period?: string
  updated_at?: string
  source?: Source
  methodology?: string
}

const mockIndicators: Indicator[] = indicatorSlugs.map((slug) => ({
  slug,
  name: {
    gdp: 'Валовой внутренний продукт',
    inflation: 'Инфляция',
    'key-rate': 'Ключевая ставка',
    'exchange-rates': 'Валютные курсы',
    unemployment: 'Безработица',
    'public-debt': 'Государственный долг',
    'industrial-production': 'Промышленное производство',
  }[slug],
  description: 'Демонстрационная карточка показателя.',
  unit: '',
  latest_value: 0,
  change: 0,
  period: 'Демо-период',
  updated_at: 'Демо-данные',
  source: { name: 'Демонстрационный источник' },
}))

const mocksEnabled = import.meta.env.VITE_USE_MOCKS === 'true'

export async function getIndicators(): Promise<Indicator[]> {
  if (mocksEnabled) return mockIndicators
  return unwrapList(await apiGet<Indicator[] | { results?: Indicator[] }>('/api/v1/indicators/'))
}

export async function getIndicator(slug: string): Promise<Indicator | null> {
  if (mocksEnabled) return mockIndicators.find((indicator) => indicator.slug === slug) ?? null
  try {
    return await apiGet<Indicator>(`/api/v1/indicators/${encodeURIComponent(slug)}/`)
  } catch (error) {
    if (error instanceof Error && /404|not found/i.test(error.message)) return null
    throw error
  }
}

export async function getSeries(slug: string, range: { from: string; to: string }): Promise<DataPoint[]> {
  if (mocksEnabled) return []
  const params = new URLSearchParams(range)
  return unwrapList(await apiGet<DataPoint[] | { results?: DataPoint[] }>(
    `/api/v1/indicators/${encodeURIComponent(slug)}/series/?${params}`,
  ))
}

export { indicatorSlugs }

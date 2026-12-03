export const indicatorSlugs = [
  'gdp',
  'inflation',
  'key-rate',
  'exchange-rates',
  'unemployment',
  'public-debt',
  'industrial-production',
] as const

export type IndicatorSlug = (typeof indicatorSlugs)[number]

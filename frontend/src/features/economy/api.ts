import { indicatorConfig, type IndicatorSlug } from './config.mjs'

export type EconomyIndicator = (typeof indicatorConfig)[number] & {
  demo: boolean
}

export type EconomyDataState = {
  indicators: EconomyIndicator[]
  demo: boolean
}

export function getEconomyData(): EconomyDataState {
  const demo = import.meta.env.VITE_USE_MOCKS === 'true'
  return {
    indicators: demo ? indicatorConfig.map((indicator) => ({ ...indicator, demo: true })) : [],
    demo,
  }
}

export function getEconomyIndicator(slug: string): EconomyIndicator | null {
  const indicator = indicatorConfig.find((item) => item.slug === slug)
  if (!indicator) return null
  return import.meta.env.VITE_USE_MOCKS === 'true' ? { ...indicator, demo: true } : null
}

export function isIndicatorSlug(slug: string): slug is IndicatorSlug {
  return indicatorConfig.some((item) => item.slug === slug)
}

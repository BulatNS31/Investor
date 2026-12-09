export const indicatorConfig: readonly {
  readonly slug: string
  readonly title: string
}[]

export const indicatorSlugs: string[]
export type IndicatorSlug = (typeof indicatorConfig)[number]['slug']

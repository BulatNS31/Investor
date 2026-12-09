import { Link, useLoaderData } from 'react-router'
import type { Route } from '../../+types/pages/economy/IndicatorPage'
import { getEconomyIndicator, isIndicatorSlug } from '../../features/economy/api'
import { indicatorConfig } from '../../features/economy/config'
import { seoMeta } from '../../shared/lib/seo'
import { GlassCard } from '../../app/layouts/ui'

type IndicatorResult = {
  indicator: ReturnType<typeof getEconomyIndicator>
  slug: string
}

function load(slug: string | undefined): IndicatorResult {
  if (!slug || !isIndicatorSlug(slug)) throw new Response('Indicator not found', { status: 404 })
  return { indicator: getEconomyIndicator(slug), slug }
}

export function loader({ params }: Route.LoaderArgs) {
  return load(params.indicator)
}

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  return load(params.indicator)
}

export function meta({ params }: Route.MetaArgs) {
  const title = indicatorConfig.find(({ slug }) => slug === params.indicator)?.title ?? 'Показатель'
  return seoMeta({ title: `${title} — Investor`, description: `Информация о показателе «${title}».`, path: `/economy/${params.indicator}` })
}

export default function IndicatorPage() {
  const { indicator, slug } = useLoaderData<typeof loader>()
  const title = indicatorConfig.find((item) => item.slug === slug)?.title ?? 'Показатель'
  return (
    <article className="space-y-5">
      <Link to="/economy" className="text-[var(--accent)] underline">← Экономика</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      {indicator?.demo && <p className="rounded-xl border border-amber-500 bg-amber-100 px-4 py-3 font-semibold text-amber-950" role="note">Демо-данные, не для публикации</p>}
      <GlassCard><p className="text-[var(--text-secondary)]">Данные по показателю появятся после подключения соответствующего API.</p></GlassCard>
    </article>
  )
}

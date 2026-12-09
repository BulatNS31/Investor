
import { Link, useLoaderData } from 'react-router'
import { getEconomyData } from '../../features/economy/api'
import { seoMeta } from '../../shared/lib/seo'
import { GlassCard } from '../../app/layouts/ui'

export function loader() {
  return getEconomyData()
}

export function clientLoader() {
  return getEconomyData()
}

export function meta() {
  return seoMeta({
    title: 'Экономика — Investor',
    description: 'Экономические показатели и доступные данные.',
    path: '/economy',
  })
}

export default function EconomyPage() {
  const data = useLoaderData<typeof loader>()

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold sm:text-4xl">Экономика</h1>

      {data.demo && (
        <p
          className="rounded-xl border border-amber-500 bg-amber-100 px-4 py-3 font-semibold text-amber-950"
          role="note"
        >
          Демо-данные, не для публикации
        </p>
      )}

      {data.indicators.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.indicators.map(({ slug, title }) => (
            <li key={slug}>
              <Link className="block" to={`/economy/${slug}`}>
                <GlassCard title={title}>
                  <span className="text-[var(--text-secondary)]">
                    Открыть показатель →
                  </span>
                </GlassCard>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <GlassCard>
          <p className="text-[var(--text-secondary)]">
            Данные по экономическим показателям пока недоступны.
          </p>
        </GlassCard>
      )}
    </div>
  )
}

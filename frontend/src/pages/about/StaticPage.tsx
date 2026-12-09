import { GlassCard } from '../../app/layouts/ui'
import type { ReactNode } from 'react'

export function StaticPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="space-y-5">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <GlassCard><div className="max-w-3xl space-y-4 text-[var(--text-secondary)]">{children}</div></GlassCard>
    </article>
  )
}

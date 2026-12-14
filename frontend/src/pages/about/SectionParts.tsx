import type { ReactNode } from 'react'

export function SectionHeader({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <h2
        id={id}
        className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
      >
        {title}
      </h2>
      {children && <p className="max-w-2xl">{children}</p>}
    </div>
  )
}

/** Заглушка, пока ленивая секция подгружается */
export function SectionSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-4">
      <div className="h-7 w-56 animate-pulse rounded-lg bg-[var(--border)] motion-reduce:animate-none" />
      <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-[var(--border)] motion-reduce:animate-none" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-[var(--border)] motion-reduce:animate-none" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-[var(--border)] motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Загрузка раздела…</span>
    </div>
  )
}
import { useId, useState, type ReactNode } from 'react'

export type AccordionEntry = {
  id: string
  title: string
  /** Короткая подсказка под заголовком — видна, пока блок закрыт */
  summary?: string
  icon?: ReactNode
  content: ReactNode
}

type AccordionProps = {
  items: AccordionEntry[]
  /** id блоков, которые открыты сразу */
  defaultOpen?: string[]
  className?: string
}

export function Accordion({ items, defaultOpen = [], className = '' }: AccordionProps) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultOpen))

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <ul
      className={`divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] ${className}`}
    >
      {items.map((item) => (
        <AccordionRow
          key={item.id}
          item={item}
          isOpen={open.has(item.id)}
          onToggle={() => toggle(item.id)}
        />
      ))}
    </ul>
  )
}

function AccordionRow({
  item,
  isOpen,
  onToggle,
}: {
  item: AccordionEntry
  isOpen: boolean
  onToggle: () => void
}) {
  const uid = useId()
  const buttonId = `${uid}-button`
  const panelId = `${uid}-panel`

  return (
    <li>
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-[color-mix(in_srgb,var(--accent)_6%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] sm:px-5"
        >
          {item.icon && (
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-xl"
            >
              {item.icon}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-[var(--text-primary)]">
              {item.title}
            </span>
            {item.summary && (
              <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">
                {item.summary}
              </span>
            )}
          </span>
          <Chevron open={isOpen} />
        </button>
      </h3>

      {/*
        Контент всегда остаётся в DOM (важно для SEO), а скрывается через
        grid-template-rows 0fr → 1fr. visibility убирает закрытый блок
        из табуляции и из дерева доступности.
      */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`space-y-3 px-4 pb-5 text-sm leading-relaxed sm:px-5 ${
              item.icon ? 'pl-[4.5rem] sm:pl-[4.75rem]' : ''
            }`}
          >
            {item.content}
          </div>
        </div>
      </div>
    </li>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`h-5 w-5 shrink-0 text-[var(--text-secondary)] transition-transform duration-300 motion-reduce:transition-none ${
        open ? 'rotate-180' : ''
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  )
}
type Definition = { term: string; text: string }

/** Список «термин — пояснение» с акцентной точкой вместо стандартных маркеров */
export function DefinitionList({ items }: { items: Definition[] }) {
  return (
    <ul className="space-y-3">
      {items.map(({ term, text }) => (
        <li key={term} className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
          />
          <span>
            <strong className="text-[var(--text-primary)]">{term}.</strong> {text}
          </span>
        </li>
      ))}
    </ul>
  )
}
import { Accordion, type AccordionEntry } from './Accordion'
import { SectionHeader } from './SectionParts'

const items: AccordionEntry[] = [
  {
    id: 'accessible',
    title: 'Доступность',
    content: <p>Объясняем сложные финансовые темы понятным языком.</p>,
  },
  {
    id: 'informative',
    title: 'Информативность',
    content: <p>Собираем полезные данные и материалы в одном месте.</p>,
  },
  {
    id: 'visual',
    title: 'Наглядность',
    content: <p>Используем графики, таблицы и визуализацию данных.</p>,
  },
  {
    id: 'education',
    title: 'Образование',
    content: <p>Помогаем постепенно расширять знания о финансовом мире.</p>,
  },
]

export default function PrinciplesSection() {
  return (
    <section aria-labelledby="principles-heading" className="space-y-4">
      <SectionHeader id="principles-heading" title="Наши принципы" />
      <Accordion items={items} />
    </section>
  )
}
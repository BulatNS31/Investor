import { Accordion, type AccordionEntry } from './Accordion'
import { SectionHeader } from './SectionParts'

const courses = [
  {
    id: 'stocks',
    title: 'Акции',
    icon: '📈',
    summary: 'Фондовый рынок, дивиденды и изучение компаний',
    description:
      'Что такое акции, как работает фондовый рынок, откуда берутся дивиденды и какие показатели используются для изучения компаний.',
    topics: [
      'Что такое акции',
      'Как работает фондовый рынок',
      'Откуда берутся дивиденды',
      'Показатели для изучения компаний',
    ],
  },
  {
    id: 'bonds',
    title: 'Облигации',
    icon: '📄',
    summary: 'Купоны, доходность и сроки погашения',
    description:
      'Устройство долговых инструментов, купонные выплаты, доходность, сроки погашения и основные виды рисков.',
    topics: [
      'Устройство долговых инструментов',
      'Купонные выплаты',
      'Доходность и сроки погашения',
      'Основные виды рисков',
    ],
  },
  {
    id: 'crypto',
    title: 'Криптовалюты',
    icon: '₿',
    summary: 'Блокчейн, цифровые активы и особенности рынка',
    description:
      'Основы блокчейна, цифровые активы, принципы работы криптовалют и особенности криптовалютного рынка.',
    topics: [
      'Основы блокчейна',
      'Цифровые активы',
      'Принципы работы криптовалют',
      'Особенности криптовалютного рынка',
    ],
  },
  {
    id: 'basics',
    title: 'Основы инвестирования',
    icon: '🎓',
    summary: 'Финансовая грамотность, риск и диверсификация',
    description:
      'Базовые финансовые понятия, диверсификация, соотношение доходности и риска и другие основы финансовой грамотности.',
    topics: [
      'Базовые финансовые понятия',
      'Диверсификация',
      'Соотношение доходности и риска',
      'Основы финансовой грамотности',
    ],
  },
]

const items: AccordionEntry[] = courses.map((course) => ({
  id: course.id,
  title: course.title,
  icon: course.icon,
  summary: course.summary,
  content: (
    <>
      <p>{course.description}</p>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {course.topics.map((topic) => (
          <li key={topic} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
            />
            <span>{topic}</span>
          </li>
        ))}
      </ul>
    </>
  ),
}))

export default function CoursesSection() {
  return (
    <section aria-labelledby="courses-heading" className="space-y-4">
      <SectionHeader id="courses-heading" title="Обучение инвестициям">
        Курсы и материалы для начинающих: последовательно знакомимся с
        финансовыми инструментами, терминами и принципами работы рынков.
      </SectionHeader>

      <Accordion items={items} />

      <p className="text-sm">
        Материалы рассчитаны преимущественно на начинающих пользователей и будут
        постепенно дополняться новыми темами и уроками.
      </p>
    </section>
  )
}
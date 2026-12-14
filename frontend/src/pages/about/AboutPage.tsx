import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'
import { Accordion, type AccordionEntry } from './Accordion'
import { SectionHeader, SectionSkeleton } from './SectionParts'

const CoursesSection = lazy(() => import('./CoursesSection'))
const PrinciplesSection = lazy(() => import('./PrinciplesSection'))

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({
    title: 'О платформе Investor — аналитика, экономика и обучение',
    description:
      'Investor — информационно-аналитическая и образовательная платформа. Изучайте российские компании, экономику, акции, облигации и криптовалюты.',
    path: '/about',
  })
}

const directions: AccordionEntry[] = [
  {
    id: 'companies',
    icon: '🏢',
    title: 'Компании и бизнес',
    summary: 'Российские компании, их результаты и отрасли',
    content: (
      <p>
        Информация о российских компаниях, их деятельности, финансовых
        результатах, производственных показателях и положении в различных
        отраслях экономики.
      </p>
    ),
  },
  {
    id: 'economy',
    icon: '📊',
    title: 'Экономика и статистика',
    summary: 'Инфляция, ВВП, ключевая ставка, валютные курсы',
    content: (
      <p>
        Экономические показатели, инфляция, ВВП, ключевая ставка, валютные
        курсы и другие данные, которые помогают лучше понимать происходящие
        экономические процессы.
      </p>
    ),
  },
  {
    id: 'analytics',
    icon: '📰',
    title: 'Аналитика и публикации',
    summary: 'Обзоры и статьи о рынках и экономике',
    content: (
      <p>
        Обзоры, статьи и информационные материалы о компаниях, финансовых
        рынках, экономике и инвестиционной индустрии.
      </p>
    ),
  },
  {
    id: 'education',
    icon: '🎓',
    title: 'Образовательные материалы',
    summary: 'Курсы для начинающих',
    content: (
      <p>
        Учебные материалы и курсы для начинающих, которые помогут познакомиться
        с основными финансовыми понятиями и принципами работы различных рынков.
      </p>
    ),
  },
]

const disclaimer: AccordionEntry[] = [
  {
    id: 'disclaimer',
    icon: '⚠️',
    title: 'Важная информация',
    summary: 'Материалы платформы не являются инвестиционной рекомендацией',
    content: (
      <>
        <p>
          Все материалы, публикации, обзоры и образовательные курсы, размещённые
          на платформе Investor, предназначены исключительно для
          информационных, ознакомительных, образовательных и развлекательных
          целей.
        </p>
        <p>
          Информация на платформе не является индивидуальной инвестиционной
          рекомендацией, предложением или побуждением к покупке, продаже либо
          совершению иных операций с ценными бумагами, финансовыми
          инструментами и цифровыми активами.
        </p>
        <p>
          Материалы не учитывают индивидуальные финансовые обстоятельства,
          инвестиционные цели и допустимый уровень риска конкретного
          пользователя. Информация может содержать неточности или устаревшие
          сведения.
        </p>
        <p>
          Любые решения, связанные с инвестициями, пользователь принимает
          самостоятельно и на собственный риск. Перед принятием финансовых
          решений рекомендуется проводить собственное исследование и оценивать
          возможные риски.
        </p>
      </>
    ),
  },
]

export default function AboutPage() {
  return (
    <StaticPage title="О платформе">
      <div className="space-y-12">
        {/* Введение */}
        <section className="relative isolate space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 -top-10 -z-10 h-44 w-44 rounded-full bg-[var(--accent)] opacity-20 blur-3xl"
          />
          <p className="text-2xl font-semibold leading-snug tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Больше знаний о финансах, меньше сложных объяснений.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Investor</strong> —
            информационно-аналитическая и образовательная платформа для людей,
            которые интересуются инвестициями, финансами, компаниями и
            экономикой.
          </p>
          <p>
            Наша задача — сделать сложную финансовую и экономическую информацию
            доступнее и понятнее. Мы объединяем данные о компаниях,
            экономическую статистику, аналитические материалы и образовательный
            контент в одном пространстве.
          </p>
          <p>
            Платформа ориентирована как на начинающих пользователей, которые
            только знакомятся с финансовыми рынками, так и на тех, кто хочет
            глубже изучать компании, отрасли и экономические процессы.
          </p>
        </section>

        {/* Направления */}
        <section aria-labelledby="directions-heading" className="space-y-4">
          <SectionHeader id="directions-heading" title="Основные направления">
            Нажмите на блок, чтобы узнать подробнее.
          </SectionHeader>
          <Accordion items={directions} />
        </section>

        {/* Курсы — ленивая загрузка */}
        <Suspense fallback={<SectionSkeleton rows={4} />}>
          <CoursesSection />
        </Suspense>

        {/* Принципы — ленивая загрузка */}
        <Suspense fallback={<SectionSkeleton rows={4} />}>
          <PrinciplesSection />
        </Suspense>

        {/* Миссия */}
        <section className="space-y-2 border-l-2 border-[var(--accent)] pl-5">
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            Наша миссия
          </h2>
          <p>
            Мы стремимся создать единое информационное пространство, в котором
            каждый сможет изучать финансовые рынки, знакомиться с компаниями,
            следить за экономическими показателями и постепенно расширять свои
            знания о финансовом мире.
          </p>
          <p className="font-semibold text-[var(--text-primary)]">
            Investor — пространство для изучения финансов, бизнеса и экономики.
          </p>
        </section>

        {/* Дисклеймер: открыт по умолчанию и не подгружается лениво */}
        <section aria-label="Отказ от ответственности">
          <Accordion
            items={disclaimer}
            defaultOpen={['disclaimer']}
            className="bg-[color-mix(in_srgb,var(--accent)_5%,transparent)]"
          />
        </section>

        {/* Навигация */}
        <nav
          aria-label="Информация о проекте"
          className="flex flex-wrap gap-x-6 gap-y-3 border-t border-[var(--border)] pt-5 text-sm"
        >
          <Link
            className="text-[var(--accent)] underline-offset-4 hover:underline"
            to="/about/sources"
          >
            Источники данных
          </Link>
          <Link
            className="text-[var(--accent)] underline-offset-4 hover:underline"
            to="/about/methodology"
          >
            Методология
          </Link>
          <Link
            className="text-[var(--accent)] underline-offset-4 hover:underline"
            to="/about/contacts"
          >
            Контакты
          </Link>
        </nav>
      </div>
    </StaticPage>
  )
}
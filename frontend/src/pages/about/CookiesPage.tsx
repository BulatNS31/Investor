import { lazy, Suspense } from 'react'
import { emptyLoader, emptyClientLoader, seoMeta } from '../../shared/lib/seo'
import { StaticPage } from './StaticPage'
import { Accordion, type AccordionEntry } from './Accordion'
import { DefinitionList } from './DefinitionList'
import { SectionHeader, SectionSkeleton } from './SectionParts'

// Нижние разделы подгружаются отдельным чанком
const CookiesDetails = lazy(() => import('./CookiesDetails'))

export const loader = emptyLoader
export const clientLoader = emptyClientLoader

export function meta() {
  return seoMeta({
    title: 'Cookie — Investor',
    description:
      'Информация о файлах cookie, их назначении и способах управления ими на платформе Investor.',
    path: '/about/cookies',
  })
}

const summary = [
  {
    label: 'Что это',
    text: 'Небольшие текстовые файлы в браузере или на устройстве.',
  },
  {
    label: 'Зачем',
    text: 'Работа сайта, сохранение настроек, анализ посещаемости.',
  },
  {
    label: 'Как управлять',
    text: 'Через настройки вашего браузера.',
  },
]

const basics: AccordionEntry[] = [
  {
    id: 'what',
    icon: '🍪',
    title: 'Что такое cookie',
    summary: 'Небольшие файлы, которые сайт сохраняет в браузере',
    content: (
      <p>
        Cookie — это небольшие текстовые файлы, которые сохраняются в браузере
        или на устройстве пользователя при посещении сайта. Они позволяют сайту
        запоминать определённую информацию между посещениями и взаимодействиями
        со страницами.
      </p>
    ),
  },
  {
    id: 'purposes',
    icon: '🎯',
    title: 'Для чего используются cookie',
    summary: 'Работа сайта, настройки и анализ платформы',
    content: (
      <>
        <p>
          В зависимости от используемых функций cookie могут применяться для
          следующих целей:
        </p>
        <DefinitionList
          items={[
            {
              term: 'Обеспечение работы сайта',
              text: 'Поддержка основных функций, навигации и корректного отображения страниц.',
            },
            {
              term: 'Сохранение настроек',
              text: 'Запоминание выбранных параметров интерфейса и пользовательских предпочтений, если такая функция предусмотрена.',
            },
            {
              term: 'Анализ работы платформы',
              text: 'При использовании соответствующих инструментов обезличенная информация может применяться для оценки посещаемости и улучшения сайта.',
            },
          ]}
        />
      </>
    ),
  },
]

export default function CookiesPage() {
  return (
    <StaticPage title="Cookie">
      <div className="space-y-10">
        {/* Введение и краткая сводка */}
        <section className="space-y-5">
          <p className="text-lg leading-relaxed text-[var(--text-primary)]">
            Платформа Investor может использовать файлы cookie и аналогичные
            технологии для корректной работы сайта, сохранения пользовательских
            настроек и улучшения взаимодействия с материалами платформы.
          </p>

          <dl className="grid divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {summary.map((item) => (
              <div
                key={item.label}
                className="space-y-1 bg-[color-mix(in_srgb,var(--accent)_5%,transparent)] p-4"
              >
                <dt className="font-semibold text-[var(--text-primary)]">
                  {item.label}
                </dt>
                <dd className="text-sm">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Основное: сразу в основном бандле */}
        <section aria-labelledby="cookies-basics-heading" className="space-y-4">
          <SectionHeader id="cookies-basics-heading" title="Что нужно знать">
            Нажмите на блок, чтобы раскрыть подробности.
          </SectionHeader>
          <Accordion items={basics} defaultOpen={['what']} />
        </section>

        {/* Подробности: ленивая загрузка */}
        <Suspense fallback={<SectionSkeleton rows={4} />}>
          <CookiesDetails />
        </Suspense>
      </div>
    </StaticPage>
  )
}
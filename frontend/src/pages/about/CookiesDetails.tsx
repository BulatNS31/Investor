import { Link } from 'react-router'
import { Accordion, type AccordionEntry } from './Accordion'
import { DefinitionList } from './DefinitionList'
import { SectionHeader } from './SectionParts'

const items: AccordionEntry[] = [
  {
    id: 'types',
    icon: '🗂️',
    title: 'Какие бывают cookie',
    summary: 'Сессионные и постоянные, собственные и сторонние',
    content: (
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <h4 className="font-semibold text-[var(--text-primary)]">
            По сроку хранения
          </h4>
          <DefinitionList
            items={[
              {
                term: 'Сессионные',
                text: 'Хранятся временно и обычно удаляются после закрытия браузера.',
              },
              {
                term: 'Постоянные',
                text: 'Сохраняются на устройстве в течение установленного срока или до момента их удаления пользователем.',
              },
            ]}
          />
        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-[var(--text-primary)]">
            По источнику
          </h4>
          <DefinitionList
            items={[
              {
                term: 'Собственные',
                text: 'Создаются непосредственно посещаемым сайтом.',
              },
              {
                term: 'Сторонние',
                text: 'Могут создаваться внешними сервисами, если они интегрированы в платформу.',
              },
            ]}
          />
        </div>
      </div>
    ),
  },
  {
    id: 'management',
    icon: '⚙️',
    title: 'Управление cookie',
    summary: 'Как ограничить или удалить cookie в браузере',
    content: (
      <>
        <p>
          Пользователь может ограничить или удалить cookie через настройки
          своего браузера. Большинство браузеров позволяют просматривать
          сохранённые файлы, блокировать их создание или удалять ранее
          сохранённые данные.
        </p>
        <p>
          Отключение отдельных cookie может повлиять на работу некоторых функций
          сайта и сохранение пользовательских настроек.
        </p>
      </>
    ),
  },
  {
    id: 'personal-data',
    icon: '🔒',
    title: 'Персональные данные',
    summary: 'Когда информация из cookie может считаться персональной',
    content: (
      <>
        <p>
          Сами по себе cookie не обязательно позволяют установить личность
          пользователя. Однако информация, полученная с их помощью, в отдельных
          случаях может относиться к персональным данным или использоваться
          совместно с другой информацией.
        </p>
        <p>
          Порядок обработки персональных данных определяется применимыми
          правилами и документами платформы.
        </p>
      </>
    ),
  },
  {
    id: 'changes',
    icon: '🔄',
    title: 'Изменения политики',
    summary: 'Когда и где обновляется эта страница',
    content: (
      <p>
        Информация на этой странице может обновляться при изменении
        функциональности сайта, подключении новых сервисов или изменении
        применимых требований. Актуальная редакция всегда доступна на этой
        странице.
      </p>
    ),
  },
]

export default function CookiesDetails() {
  return (
    <>
      <section aria-labelledby="cookies-details-heading" className="space-y-4">
        <SectionHeader id="cookies-details-heading" title="Подробнее" />
        <Accordion items={items} />
      </section>

      <p className="border-t border-[var(--border)] pt-5 text-sm">
        По вопросам работы платформы можно обратиться через страницу{' '}
        <Link
          to="/about/contacts"
          className="text-[var(--accent)] underline-offset-4 hover:underline"
        >
          «Контакты»
        </Link>
        .
      </p>
    </>
  )
}
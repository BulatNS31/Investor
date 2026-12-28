export type NavIconName =
  | 'home' | 'building' | 'globe' | 'factory' | 'bar-chart' | 'line-chart'
  | 'info' | 'database' | 'book' | 'mail' | 'layout' | 'file-text'
  | 'users' | 'history' | 'settings' | 'cookie'

export type NavItem = {
  label: string
  to: string
  icon: NavIconName
  children?: NavItem[]
}

export type NavSection = {
  label: string
  items: NavItem[]
}

export const siteNav: NavSection[] = [
  {
    label: 'Основное',
    items: [
      { label: 'Главная', to: '/', icon: 'home' },
      { label: 'Компании', to: '/companies', icon: 'building' },
      {
        label: 'Экономика',
        to: '/economy',
        icon: 'globe',
        children: [
          { label: 'Обзор', to: '/economy', icon: 'globe' },
          { label: 'ВВП', to: '/economy/gdp', icon: 'globe' },
          { label: 'Инфляция', to: '/economy/inflation', icon: 'globe' },
          { label: 'Ключевая ставка', to: '/economy/key-rate', icon: 'globe' },
          { label: 'Валютные курсы', to: '/economy/exchange-rates', icon: 'globe' },
          { label: 'Безработица', to: '/economy/unemployment', icon: 'globe' },
          { label: 'Госдолг', to: '/economy/public-debt', icon: 'globe' },
          { label: 'Промышленное производство', to: '/economy/industrial-production', icon: 'globe' },
        ],
      },
      { label: 'Статьи', to: '/articles', icon: 'line-chart' },
    ],
  },
  {
    label: 'О проекте',
    items: [
      { label: 'О платформе', to: '/about', icon: 'info' },
      { label: 'Источники данных', to: '/about/sources', icon: 'database' },
      { label: 'Методология', to: '/about/methodology', icon: 'book' },
      { label: 'Контакты', to: '/about/contacts', icon: 'mail' },
      { label: 'Cookie', to: '/about/cookies', icon: 'cookie' },
    ],
  },
]

export const adminNav: NavSection[] = [
  {
    label: 'Управление',
    items: [
      { label: 'Дашборд', to: '/admin', icon: 'layout' },
      { label: 'Статьи', to: '/admin?tab=articles', icon: 'file-text' },
      { label: 'Компании', to: '/admin?tab=companies', icon: 'building' },
      { label: 'Медиатека', to: '/admin?tab=media', icon: 'database' },
      { label: 'Справочники', to: '/admin?tab=references', icon: 'settings' },
    ],
  },
]

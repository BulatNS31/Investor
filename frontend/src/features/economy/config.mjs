export const indicatorConfig = [
  { slug: 'gdp', title: 'Валовой внутренний продукт' },
  { slug: 'inflation', title: 'Инфляция' },
  { slug: 'key-rate', title: 'Ключевая ставка' },
  { slug: 'exchange-rates', title: 'Валютные курсы' },
  { slug: 'unemployment', title: 'Безработица' },
  { slug: 'public-debt', title: 'Государственный долг' },
  { slug: 'industrial-production', title: 'Промышленное производство' },
]

export const indicatorSlugs = indicatorConfig.map(({ slug }) => slug)

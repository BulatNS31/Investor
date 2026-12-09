import {
  index,
  layout,
  route,
  type RouteConfig,
} from '@react-router/dev/routes'

export default [
  layout('./app/layouts/SiteLayout.tsx', [
    index('./pages/home/HomePage.tsx'),
    route('companies', './pages/companies/CompaniesPage.tsx'),
    route('companies/compare', './pages/companies/CompareCompaniesPage.tsx'),
    route('companies/:slug', './pages/companies/CompanyDetailPage.tsx'),
    route('economy', './pages/economy/EconomyPage.tsx'),
    route('economy/:indicator', './pages/economy/IndicatorPage.tsx'),
    route('articles', './pages/articles/ArticlesPage.tsx'),
    route('articles/:slug', './pages/articles/ArticlePage.tsx'),
    route('search', './pages/search/SearchPage.tsx'),
    route('about', './pages/about/AboutPage.tsx'),
    route('about/sources', './pages/about/SourcesPage.tsx'),
    route('about/methodology', './pages/about/MethodologyPage.tsx'),
    route('about/contacts', './pages/about/ContactsPage.tsx'),
    route('about/cookies', './pages/about/CookiesPage.tsx'),
    route('404', './pages/not-found/Static404Page.tsx'),
    route('*', './pages/not-found/NotFoundPage.tsx'),
  ]),
  route('admin', './app/layouts/AdminLayout.tsx', [
    index('./pages/admin/AdminIndexPage.tsx'),
    route('login', './pages/admin/AdminLoginPage.tsx'),
  ]),
] satisfies RouteConfig

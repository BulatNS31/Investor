import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { request, type Paginated } from '../../shared/api/client'
import { ApiError } from '../../shared/api/errors'
import { seoMeta } from '../../shared/lib/seo'
import { GlassCard } from '../../app/layouts/ui'
import { AdminRichEditor } from './AdminRichEditor'

export function meta() {
  return seoMeta({ title: 'Администрирование — Investor', description: 'Панель администрирования Investor.', path: '/admin', noindex: true })
}

type Status = { id: number; name: string; slug: string }
type Ref = { id: number; name: string; slug: string }
type Article = {
  id: number
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  cover_image: string | null
  reading_time: number | null
  seo_title: string | null
  seo_description: string | null
  status: Status
  published_at: string | null
  created_at: string
  updated_at: string
  categories: Ref[]
  tags: Ref[]
  companies: Ref[]
  industries: Array<Ref & { description: string | null }>
}
type Company = {
  id: number
  name: string
  short_name: string | null
  slug: string
  description: string | null
  history: string | null
  logo: string | null
  website: string | null
  inn: string | null
  ogrn: string | null
  legal_address: string | null
  headquarters: string | null
  founded_at: string | null
  industries: Array<Ref & { is_primary: boolean }>
  updated_at: string
}

const tabs = [
  ['dashboard', 'Дашборд'],
  ['articles', 'Статьи'],
  ['companies', 'Компании'],
  ['media', 'Медиатека'],
  ['references', 'Справочники'],
] as const

function ErrorNotice({ error }: { error: string }) {
  if (!error) return null
  return <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>
}

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function Dashboard() {
  const [counts, setCounts] = useState({ articles: 0, companies: 0, industries: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      request<Paginated<Article> | Article[]>('/api/v1/articles/'),
      request<Paginated<Company> | Company[]>('/api/v1/companies/'),
      request<Paginated<Ref> | Ref[]>('/api/v1/industries/'),
    ]).then(([articles, companies, industries]) => {
      setCounts({
        articles: Array.isArray(articles) ? articles.length : articles.count,
        companies: Array.isArray(companies) ? companies.length : companies.count,
        industries: Array.isArray(industries) ? industries.length : industries.count,
      })
    }).catch((caught) => setError(caught instanceof ApiError ? caught.message : 'Не удалось загрузить показатели'))
  }, [])

  return (
    <div className="space-y-5">
      <ErrorNotice error={error} />
      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard title="Статьи"><strong className="text-3xl">{counts.articles}</strong></GlassCard>
        <GlassCard title="Компании"><strong className="text-3xl">{counts.companies}</strong></GlassCard>
        <GlassCard title="Отрасли"><strong className="text-3xl">{counts.industries}</strong></GlassCard>
      </div>
    </div>
  )
}

function ArticleManager() {
  const [articles, setArticles] = useState<Article[]>([])
  const [statuses, setStatuses] = useState<Status[]>([])
  const [categories, setCategories] = useState<Ref[]>([])
  const [tags, setTags] = useState<Ref[]>([])
  const [companies, setCompanies] = useState<Ref[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Article | null>(null)
  const [preview, setPreview] = useState<Article | null>(null)
  const [query, setQuery] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [articlePage, statusPage, categoryPage, tagPage, companyPage] = await Promise.all([
        request<Paginated<Article> | Article[]>('/api/v1/articles/'),
        request<Paginated<Status> | Status[]>('/api/v1/article-statuses/'),
        request<Paginated<Ref> | Ref[]>('/api/v1/categories/'),
        request<Paginated<Ref> | Ref[]>('/api/v1/tags/'),
        request<Paginated<Ref> | Ref[]>('/api/v1/companies/'),
      ])
      setArticles(Array.isArray(articlePage) ? articlePage : articlePage.results)
      setStatuses(Array.isArray(statusPage) ? statusPage : statusPage.results)
      setCategories(Array.isArray(categoryPage) ? categoryPage : categoryPage.results)
      setTags(Array.isArray(tagPage) ? tagPage : tagPage.results)
      setCompanies(Array.isArray(companyPage) ? companyPage : companyPage.results)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось загрузить статьи')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const remove = async (article: Article) => {
    if (!window.confirm(`Удалить статью «${article.title}»?`)) return
    try {
      await request(`/api/v1/articles/${encodeURIComponent(article.slug)}/`, { method: 'DELETE' })
      await load()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось удалить статью')
    }
  }

  const openArticle = async (article: Article) => {
    try {
      const detail = await request<Article>(`/api/v1/articles/${encodeURIComponent(article.slug)}/`)
      setEditing(detail)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось открыть статью')
    }
  }

  const openPreview = async (article: Article) => {
    try {
      const detail = await request<Article>(`/api/v1/articles/${encodeURIComponent(article.slug)}/`)
      setPreview(detail)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось загрузить предпросмотр')
    }
  }

  const visible = articles.filter((article) =>
    `${article.title} ${article.slug}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск статей"
          className="glass h-10 min-w-56 rounded-xl px-3 outline-none"
        />
        <button type="button" className="h-10 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text-on-accent)]" onClick={() => setEditing({} as Article)}>Новая статья</button>
      </div>
      <ErrorNotice error={error} />
      {loading ? <div className="glass rounded-2xl p-6">Загрузка…</div> : visible.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-[var(--text-secondary)]">Статей не найдено</div>
      ) : (
        <div className="grid gap-3">
          {visible.map((article) => (
            <GlassCard key={article.id} padding="p-4" action={
              <div className="flex gap-2">
                <button type="button" className="rounded-lg px-2 py-1 text-sm hover:bg-[var(--accent-soft)]" onClick={() => void openPreview(article)}>Просмотр</button>
                <button type="button" className="rounded-lg px-2 py-1 text-sm hover:bg-[var(--accent-soft)]" onClick={() => void openArticle(article)}>Изменить</button>
                <button type="button" className="rounded-lg px-2 py-1 text-sm text-red-700 hover:bg-red-500/10" onClick={() => void remove(article)}>Удалить</button>
              </div>
            } title={article.title}>
              <div className="flex flex-wrap gap-2 text-sm text-[var(--text-secondary)]">
                <span>{article.status?.name || 'Без статуса'}</span>
                <span>• {formatDate(article.updated_at)}</span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
      {editing && (
        <ArticleEditor
          article={editing.id ? editing : null}
          statuses={statuses}
          categories={categories}
          tags={tags}
          companies={companies}
          onClose={() => setEditing(null)}
          onSaved={async () => { setEditing(null); await load() }}
        />
      )}
      {preview && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050b1f]/55 p-4" role="dialog" aria-modal="true" aria-label="Предпросмотр статьи">
          <article className="glass-strong max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2 className="text-3xl font-bold">{preview.title}</h2>
              <button type="button" className="rounded-lg px-3 py-2 hover:bg-[var(--accent-soft)]" onClick={() => setPreview(null)}>Закрыть</button>
            </div>
            {preview.cover_image && <img src={preview.cover_image} alt="" className="mb-5 max-h-72 w-full rounded-xl object-cover" />}
            <div className="article-content" dangerouslySetInnerHTML={{ __html: preview.content || '' }} />
          </article>
        </div>
      )}
    </div>
  )
}

function ArticleEditor({ article, statuses, categories, tags, companies, onClose, onSaved }: {
  article: Article | null
  statuses: Status[]
  categories: Ref[]
  tags: Ref[]
  companies: Ref[]
  onClose: () => void
  onSaved: () => void
}) {
  const [title, setTitle] = useState(article?.title || '')
  const [excerpt, setExcerpt] = useState(article?.excerpt || '')
  const [content, setContent] = useState(article?.content || '')
  const [statusId, setStatusId] = useState(article?.status?.id || statuses[0]?.id || 0)
  const [seoTitle, setSeoTitle] = useState(article?.seo_title || '')
  const [seoDescription, setSeoDescription] = useState(article?.seo_description || '')
  const [publishedAt, setPublishedAt] = useState(article?.published_at ? article.published_at.slice(0, 16) : '')
  const [categoryIds, setCategoryIds] = useState(article?.categories.map((item) => item.id) || [])
  const [tagIds, setTagIds] = useState(article?.tags.map((item) => item.id) || [])
  const [companyIds, setCompanyIds] = useState(article?.companies.map((item) => item.id) || [])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const toggleId = (ids: number[], id: number, setter: (value: number[]) => void) => {
    setter(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id])
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const body = {
        title: title.trim(),
        excerpt: excerpt.trim(),
        content,
        status_id: statusId,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
        category_ids: categoryIds,
        tag_ids: tagIds,
        company_ids: companyIds,
      }
      if (!body.title) throw new TypeError('Укажите заголовок')
      if (!statusId) throw new TypeError('Укажите статус публикации')
      if (article) {
        await request(`/api/v1/articles/${encodeURIComponent(article.slug)}/`, { method: 'PATCH', body })
      } else {
        await request('/api/v1/articles/', { method: 'POST', body })
      }
      onSaved()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : caught instanceof Error ? caught.message : 'Не удалось сохранить статью')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#050b1f]/55 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={article ? 'Редактирование статьи' : 'Новая статья'}>
      <form onSubmit={submit} className="glass-strong mx-auto max-w-5xl rounded-2xl p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">{article ? 'Редактирование статьи' : 'Новая статья'}</h2>
          <button type="button" className="rounded-lg px-3 py-2 hover:bg-[var(--accent-soft)]" onClick={onClose}>Закрыть</button>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">Заголовок</span>
              <input required value={title} onChange={(event) => setTitle(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">Краткое описание</span>
              <textarea value={excerpt} onChange={(event) => setExcerpt(event.target.value)} rows={3} className="glass w-full resize-y rounded-xl px-3 py-2 outline-none" />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">Содержание</span>
              <AdminRichEditor value={content} onChange={setContent} />
            </label>
          </div>
          <aside className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">Статус</span>
              <select value={statusId} onChange={(event) => setStatusId(Number(event.target.value))} className="glass h-11 w-full rounded-xl px-3 outline-none">
                {statuses.map((status) => <option key={status.id} value={status.id}>{status.name}</option>)}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">Публикация (отложенная)</span>
              <input type="datetime-local" value={publishedAt} onChange={(event) => setPublishedAt(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">SEO Title</span>
              <input value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} maxLength={255} className="glass h-11 w-full rounded-xl px-3 outline-none" />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-[var(--text-secondary)]">SEO Description</span>
              <textarea value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} rows={3} className="glass w-full rounded-xl px-3 py-2 outline-none" />
            </label>
            <fieldset>
              <legend className="mb-2 text-sm text-[var(--text-secondary)]">Категории</legend>
              <div className="max-h-32 space-y-1 overflow-y-auto">
                {categories.map((item) => <label key={item.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={categoryIds.includes(item.id)} onChange={() => toggleId(categoryIds, item.id, setCategoryIds)} />{item.name}</label>)}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm text-[var(--text-secondary)]">Теги</legend>
              <div className="max-h-32 space-y-1 overflow-y-auto">
                {tags.map((item) => <label key={item.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tagIds.includes(item.id)} onChange={() => toggleId(tagIds, item.id, setTagIds)} />{item.name}</label>)}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm text-[var(--text-secondary)]">Компании</legend>
              <div className="max-h-40 space-y-1 overflow-y-auto">
                {companies.map((item) => <label key={item.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={companyIds.includes(item.id)} onChange={() => toggleId(companyIds, item.id, setCompanyIds)} />{item.name}</label>)}
              </div>
            </fieldset>
          </aside>
        </div>
        <ErrorNotice error={error} />
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="h-10 rounded-xl px-4 text-sm hover:bg-[var(--accent-soft)]" onClick={onClose}>Отмена</button>
          <button type="submit" disabled={saving} className="h-10 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text-on-accent)] disabled:opacity-60">{saving ? 'Сохранение…' : 'Сохранить'}</button>
        </div>
      </form>
    </div>
  )
}

function CompanyManager() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [industries, setIndustries] = useState<Ref[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Company | null>(null)
  const [query, setQuery] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [companyPage, industryPage] = await Promise.all([
        request<Paginated<Company> | Company[]>('/api/v1/companies/'),
        request<Paginated<Ref> | Ref[]>('/api/v1/industries/'),
      ])
      setCompanies(Array.isArray(companyPage) ? companyPage : companyPage.results)
      setIndustries(Array.isArray(industryPage) ? industryPage : industryPage.results)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось загрузить компании')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const remove = async (company: Company) => {
    if (!window.confirm(`Удалить компанию «${company.name}»?`)) return
    try {
      await request(`/api/v1/companies/${encodeURIComponent(company.slug)}/`, { method: 'DELETE' })
      await load()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось удалить компанию')
    }
  }

  const openCompany = async (company: Company) => {
    try {
      const detail = await request<Company>(`/api/v1/companies/${encodeURIComponent(company.slug)}/`)
      setEditing(detail)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось открыть компанию')
    }
  }

  const visible = companies.filter((company) => `${company.name} ${company.short_name || ''} ${company.inn || ''}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск компаний" className="glass h-10 min-w-56 rounded-xl px-3 outline-none" />
        <button type="button" className="h-10 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text-on-accent)]" onClick={() => setEditing({} as Company)}>Новая компания</button>
      </div>
      <ErrorNotice error={error} />
      {loading ? <div className="glass rounded-2xl p-6">Загрузка…</div> : visible.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-[var(--text-secondary)]">Компаний не найдено</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((company) => (
            <GlassCard key={company.id} padding="p-4" title={company.name} action={
              <div className="flex gap-1">
                <button type="button" className="rounded-lg px-2 py-1 text-sm hover:bg-[var(--accent-soft)]" onClick={() => void openCompany(company)}>Изменить</button>
                <button type="button" className="rounded-lg px-2 py-1 text-sm text-red-700 hover:bg-red-500/10" onClick={() => void remove(company)}>Удалить</button>
              </div>
            }>
              <p className="text-sm text-[var(--text-secondary)]">{company.short_name || '—'} · ИНН {company.inn || '—'}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Обновлено: {formatDate(company.updated_at)}</p>
            </GlassCard>
          ))}
        </div>
      )}
      {editing && <CompanyEditor company={editing.id ? editing : null} industries={industries} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await load() }} />}
    </div>
  )
}

function CompanyEditor({ company, industries, onClose, onSaved }: {
  company: Company | null
  industries: Ref[]
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(company?.name || '')
  const [shortName, setShortName] = useState(company?.short_name || '')
  const [description, setDescription] = useState(company?.description || '')
  const [history, setHistory] = useState(company?.history || '')
  const [website, setWebsite] = useState(company?.website || '')
  const [inn, setInn] = useState(company?.inn || '')
  const [ogrn, setOgrn] = useState(company?.ogrn || '')
  const [address, setAddress] = useState(company?.legal_address || '')
  const [headquarters, setHeadquarters] = useState(company?.headquarters || '')
  const [foundedAt, setFoundedAt] = useState(company?.founded_at || '')
  const [industryIds, setIndustryIds] = useState(company?.industries.map((item) => item.id) || [])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (!name.trim()) throw new TypeError('Укажите название')
      if (inn && !/^\d{10}(\d{2})?$/.test(inn)) throw new TypeError('ИНН должен содержать 10 или 12 цифр')
      if (ogrn && !/^\d{13}(\d{2})?$/.test(ogrn)) throw new TypeError('ОГРН должен содержать 13 или 15 цифр')
      if (website && !/^https?:\/\//i.test(website)) throw new TypeError('Сайт должен начинаться с http:// или https://')
      const body = {
        name: name.trim(),
        short_name: shortName.trim() || null,
        description: description.trim() || null,
        history: history.trim() || null,
        website: website.trim() || null,
        inn: inn.trim() || null,
        ogrn: ogrn.trim() || null,
        legal_address: address.trim() || null,
        headquarters: headquarters.trim() || null,
        founded_at: foundedAt || null,
        industry_ids: industryIds,
      }
      if (company) {
        await request(`/api/v1/companies/${encodeURIComponent(company.slug)}/`, { method: 'PATCH', body })
      } else {
        await request('/api/v1/companies/', { method: 'POST', body })
      }
      onSaved()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : caught instanceof Error ? caught.message : 'Не удалось сохранить компанию')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#050b1f]/55 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={company ? 'Редактирование компании' : 'Новая компания'}>
      <form onSubmit={submit} className="glass-strong mx-auto max-w-3xl rounded-2xl p-5">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">{company ? 'Редактирование компании' : 'Новая компания'}</h2><button type="button" className="rounded-lg px-3 py-2 hover:bg-[var(--accent-soft)]" onClick={onClose}>Закрыть</button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">Название</span><input required value={name} onChange={(event) => setName(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">Краткое название</span><input value={shortName} onChange={(event) => setShortName(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">ИНН</span><input value={inn} onChange={(event) => setInn(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">ОГРН</span><input value={ogrn} onChange={(event) => setOgrn(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">Официальный сайт</span><input value={website} onChange={(event) => setWebsite(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">Дата основания</span><input type="date" value={foundedAt} onChange={(event) => setFoundedAt(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">Штаб-квартира</span><input value={headquarters} onChange={(event) => setHeadquarters(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">Юридический адрес</span><input value={address} onChange={(event) => setAddress(event.target.value)} className="glass h-11 w-full rounded-xl px-3 outline-none" /></label>
          <label className="text-sm sm:col-span-2"><span className="mb-1.5 block text-[var(--text-secondary)]">Описание</span><textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className="glass w-full rounded-xl px-3 py-2 outline-none" /></label>
          <label className="text-sm sm:col-span-2"><span className="mb-1.5 block text-[var(--text-secondary)]">История</span><textarea rows={4} value={history} onChange={(event) => setHistory(event.target.value)} className="glass w-full rounded-xl px-3 py-2 outline-none" /></label>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm text-[var(--text-secondary)]">Отрасли</legend>
            <div className="flex flex-wrap gap-3">
              {industries.map((industry) => <label key={industry.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={industryIds.includes(industry.id)} onChange={() => setIndustryIds(industryIds.includes(industry.id) ? industryIds.filter((id) => id !== industry.id) : [...industryIds, industry.id])} />{industry.name}</label>)}
            </div>
          </fieldset>
        </div>
        <ErrorNotice error={error} />
        <div className="mt-5 flex justify-end gap-2"><button type="button" className="h-10 rounded-xl px-4 text-sm hover:bg-[var(--accent-soft)]" onClick={onClose}>Отмена</button><button type="submit" disabled={saving} className="h-10 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text-on-accent)] disabled:opacity-60">{saving ? 'Сохранение…' : 'Сохранить'}</button></div>
      </form>
    </div>
  )
}

type MediaItem = { url: string; name: string; uploadedAt: string }

function MediaManager() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    setError('')
    try {
      for (const file of Array.from(files)) {
        const form = new FormData()
        form.append('file', file)
        const response = await request<{ url: string }>('/api/v1/uploads/image/', { method: 'POST', body: form })
        setItems((current) => [{ url: response.url, name: file.name, uploadedAt: new Date().toISOString() }, ...current])
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось загрузить файл')
    } finally {
      setUploading(false)
    }
  }

  const visible = items.filter((item) => item.name.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Поиск загруженных файлов" className="glass h-10 min-w-56 rounded-xl px-3 outline-none" />
        <label className="h-10 cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--text-on-accent)]">
          {uploading ? 'Загрузка…' : 'Загрузить изображение'}
          <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple className="hidden" onChange={(event) => void upload(event.target.files)} />
        </label>
      </div>
      <ErrorNotice error={error} />
      {visible.length === 0 ? <div className="glass rounded-2xl p-6 text-[var(--text-secondary)]">Изображения будут показаны после загрузки в этой сессии. Общего списка медиафайлов API пока не предоставляет.</div> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <GlassCard key={`${item.url}-${item.uploadedAt}`} padding="p-3" title={item.name}>
              <img src={item.url} alt="" className="aspect-video w-full rounded-xl bg-[var(--glass-bg)] object-cover" />
              <button type="button" className="mt-3 w-full rounded-lg px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--accent-soft)]" onClick={() => void navigator.clipboard?.writeText(item.url)}>{item.url}</button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}

type ReferenceKind = 'categories' | 'tags' | 'industries' | 'article-statuses'

function ReferencesManager() {
  const [kind, setKind] = useState<ReferenceKind>('categories')
  const [items, setItems] = useState<Ref[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async (selected: ReferenceKind = kind) => {
    setLoading(true)
    setError('')
    try {
      const page = await request<Paginated<Ref> | Ref[]>(`/api/v1/${selected}/`)
      setItems(Array.isArray(page) ? page : page.results)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось загрузить справочник')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load(kind) }, [kind])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return
    setError('')
    try {
      await request(`/api/v1/${kind}/`, { method: 'POST', body: { name: name.trim() } })
      setName('')
      await load()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось добавить запись')
    }
  }

  const remove = async (item: Ref) => {
    if (!window.confirm(`Удалить «${item.name}»?`)) return
    try {
      await request(`/api/v1/${kind}/${encodeURIComponent(item.slug)}/`, { method: 'DELETE' })
      await load()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Не удалось удалить запись')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([
          ['categories', 'Категории статей'],
          ['tags', 'Теги'],
          ['industries', 'Отрасли'],
          ['article-statuses', 'Статусы статей'],
        ] as const).map(([value, label]) => <button type="button" key={value} onClick={() => setKind(value)} className={`rounded-xl px-3 py-2 text-sm ${kind === value ? 'bg-[var(--active-bg)] font-semibold' : 'hover:bg-[var(--accent-soft)]'}`}>{label}</button>)}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Название" className="glass h-10 min-w-0 flex-1 rounded-xl px-3 outline-none" />
        <button type="submit" className="h-10 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text-on-accent)]">Добавить</button>
      </form>
      <ErrorNotice error={error} />
      {loading ? <div className="glass rounded-2xl p-6">Загрузка…</div> : items.length === 0 ? <div className="glass rounded-2xl p-6 text-[var(--text-secondary)]">Записей нет</div> : (
        <div className="glass overflow-hidden rounded-2xl">
          {items.map((item) => <div key={item.id} className="flex items-center justify-between border-b border-[var(--glass-border)] px-4 py-3 last:border-0"><span>{item.name}</span><button type="button" className="rounded-lg px-2 py-1 text-sm text-red-700 hover:bg-red-500/10" onClick={() => void remove(item)}>Удалить</button></div>)}
        </div>
      )}
    </div>
  )
}

export default function AdminIndexPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const tab = params.get('tab') || 'dashboard'
  const activeTab = tabs.some(([value]) => value === tab) ? tab : 'dashboard'

  const logout = async () => {
    await request('/api/v1/auth/logout/', { method: 'POST', retryAuth: false })
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Панель управления</h1>
          <p className="mt-2 text-[var(--text-secondary)]">Управление редакционным контентом и справочниками</p>
        </div>
        <button type="button" onClick={() => void logout()} className="rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--accent-soft)]">Выйти</button>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Разделы админ-панели">
        {tabs.map(([value, label]) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === value}
            key={value}
            onClick={() => setParams(value === 'dashboard' ? {} : { tab: value })}
            className={`rounded-xl px-3 py-2 text-sm ${activeTab === value ? 'glass-strong font-semibold text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:bg-[var(--accent-soft)]'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'articles' && <ArticleManager />}
      {activeTab === 'companies' && <CompanyManager />}
      {activeTab === 'media' && <MediaManager />}
      {activeTab === 'references' && <ReferencesManager />}
    </div>
  )
}

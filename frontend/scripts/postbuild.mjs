import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchContentPaths } from '../src/shared/api/prerender-paths.mjs'
import { indicatorSlugs } from '../src/features/economy/config.mjs'

const frontendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputDirectory = resolve(frontendDirectory, 'build/client')

function parseEnv(contents) {
  const values = {}
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match) continue
    values[match[1]] = match[2]
      .replace(/^(['"])(.*)\1$/, '$2')
      .replace(/\s+#.*$/, '')
      .trim()
  }
  return values
}

let fileEnv = {}
for (const filename of ['.env', '.env.local', '.env.production', '.env.production.local']) {
  try {
    Object.assign(fileEnv, parseEnv(await readFile(resolve(frontendDirectory, filename), 'utf8')))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

const apiUrlValue = (process.env.API_URL || fileEnv.API_URL || '').trim()
const apiUrl = apiUrlValue && apiUrlValue.toLowerCase() !== 'undefined'
  ? apiUrlValue.replace(/\/$/, '')
  : 'http://localhost:8000'
const siteUrl = (process.env.VITE_SITE_URL || fileEnv.VITE_SITE_URL || '').trim().replace(/\/$/, '')
if (!siteUrl) {
  throw new Error('VITE_SITE_URL must be set to generate an absolute sitemap')
}
const siteOrigin = new URL(siteUrl).origin

const publishedSlug = process.env.VITE_PUBLISHED_STATUS_SLUG ||
  fileEnv.VITE_PUBLISHED_STATUS_SLUG ||
  'published'

function xmlEscape(value) {
  return value.replace(/[<>&'"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  })[character])
}

function sitemapEntry(path, updatedAt) {
  const loc = `${siteOrigin}${path}`
  const lastmod = updatedAt && !Number.isNaN(Date.parse(updatedAt))
    ? `<lastmod>${new Date(updatedAt).toISOString()}</lastmod>`
    : ''
  return `<url><loc>${xmlEscape(loc)}</loc>${lastmod}</url>`
}

try {
  const content = await fetchContentPaths(apiUrl, publishedSlug)
  const staticPaths = [
    '/',
    '/companies',
    '/economy',
    ...indicatorSlugs.map((slug) => `/economy/${slug}`),
    '/articles',
    '/about',
    '/about/sources',
    '/about/methodology',
    '/about/contacts',
    '/about/cookies',
  ]
  const entries = [
    ...staticPaths.map((path) => sitemapEntry(path)),
    ...content.companies.map(({ slug, updatedAt }) =>
      sitemapEntry(`/companies/${encodeURIComponent(slug)}`, updatedAt)),
    ...content.articles.map(({ slug, updatedAt }) =>
      sitemapEntry(`/articles/${encodeURIComponent(slug)}`, updatedAt)),
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>\n`
  const robots = `User-agent: *\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`

  await mkdir(outputDirectory, { recursive: true })
  await Promise.all([
    writeFile(resolve(outputDirectory, 'sitemap.xml'), sitemap, 'utf8'),
    writeFile(resolve(outputDirectory, 'robots.txt'), robots, 'utf8'),
  ])
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error)
  throw new Error(`Postbuild sitemap generation failed using ${apiUrl}: ${detail}`)
}

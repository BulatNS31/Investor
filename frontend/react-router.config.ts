import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import type { Config } from '@react-router/dev/config'
import { fetchContentPaths } from './src/shared/api/prerender-paths.mjs'
import { indicatorSlugs } from './src/features/economy/config.mjs'

const frontendDirectory = dirname(fileURLToPath(import.meta.url))
const env = loadEnv('production', frontendDirectory, '')
const configuredApiUrl = (process.env.API_URL || env.API_URL)?.trim()
const apiUrl = (configuredApiUrl && configuredApiUrl.toLowerCase() !== 'undefined'
  ? configuredApiUrl
  : 'http://127.0.0.1:8000'
).replace(/\/$/, '')
const parsedApiUrl = new URL(apiUrl)
if (!['http:', 'https:'].includes(parsedApiUrl.protocol)) {
  throw new Error(`API_URL must use HTTP or HTTPS: ${apiUrl}`)
}
const publishedSlug = process.env.VITE_PUBLISHED_STATUS_SLUG ??
  env.VITE_PUBLISHED_STATUS_SLUG ??
  'published'
process.env.API_URL = apiUrl

const excludedPaths = new Set(['/search', '/companies/compare'])

export default {
  appDirectory: 'src',
  ssr: false,
  async prerender({ getStaticPaths }) {
    const staticPaths = getStaticPaths().filter(
      (path) =>
        !path.startsWith('/admin') &&
        !excludedPaths.has(path) &&
        path !== '/search',
    )
    const isDevCommand = process.argv.some((argument) => argument === 'dev')
    if (isDevCommand || process.env.NODE_ENV === 'development') {
      return [...new Set([...staticPaths, '/404', ...indicatorSlugs.map((slug) => `/economy/${slug}`)])]
    }

    try {
      const content = await fetchContentPaths(apiUrl, publishedSlug)
      return [
        ...new Set([
          ...staticPaths,
          '/404',
          ...content.companies.map(({ slug }) => `/companies/${encodeURIComponent(slug)}`),
          ...content.articles.map(({ slug }) => `/articles/${encodeURIComponent(slug)}`),
          ...indicatorSlugs.map((slug) => `/economy/${slug}`),
        ]),
      ]
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)

      throw new Error(
        `React Router prerender failed to load content from ${apiUrl}: ${detail}. ` +
          'Make sure Django is running and API_URL points to its origin (usually http://localhost:8000), not the Vite frontend.',
        { cause: error },
      )
    }
  },
} satisfies Config

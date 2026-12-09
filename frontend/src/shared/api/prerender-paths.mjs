export async function fetchContentPaths(apiUrl, publishedSlug) {
  const origin = new URL(apiUrl).toString().replace(/\/$/, '')
  const companies = await fetchAll(`${origin}/api/v1/companies/`)
  const articles = await fetchAll(`${origin}/api/v1/articles/`)
  return {
    companies: companies.map((company) => ({
      slug: company.slug,
      updatedAt: company.updated_at ?? null,
    })),
    articles: articles
      .filter((article) => article.status?.slug === publishedSlug)
      .map((article) => ({
        slug: article.slug,
        updatedAt: article.published_at ?? article.updated_at ?? null,
      })),
  }
}

async function fetchAll(url) {
  const values = []
  let next = new URL(url).toString()
  const visited = new Set()
  while (next) {
    if (visited.has(next)) throw new Error(`Pagination cycle detected at ${next}`)
    visited.add(next)
    const response = await fetch(next, { headers: { Accept: 'application/json' } })
    if (!response.ok) {
      throw new Error(`Content path API ${next} returned HTTP ${response.status}`)
    }
    const payload = await response.json()
    if (Array.isArray(payload)) {
      values.push(...payload)
      break
    }
    if (!payload || !Array.isArray(payload.results) || !(payload.next === null || typeof payload.next === 'string')) {
      throw new Error(`Unexpected paginated response from ${next}`)
    }
    values.push(...payload.results)
    next = payload.next === null ? null : new URL(payload.next, next).toString()
  }
  return values
}

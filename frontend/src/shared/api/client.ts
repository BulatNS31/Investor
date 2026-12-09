import { ApiError } from './errors'

type QueryValue = string | number | boolean | null | undefined

type RequestOptions = Omit<RequestInit, 'body'> & {
  query?: Record<string, QueryValue>
  body?: unknown | FormData
  retryAuth?: boolean
}

const apiBaseUrl = import.meta.env.SSR
  ? process.env.API_URL && process.env.API_URL !== 'undefined'
    ? process.env.API_URL
    : 'http://localhost:8000'
  : ''

let refreshRequest: Promise<boolean> | undefined

function withQuery(path: string, query?: Record<string, QueryValue>): string {
  if (!query) return path
  const url = new URL(path, 'http://local.invalid')
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value))
  }
  return `${url.pathname}${url.search}${url.hash}`
}

function resolveUrl(path: string): string {
  return /^https?:\/\//i.test(path) ? path : `${apiBaseUrl}${path}`
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshRequest) {
    refreshRequest = fetch(resolveUrl('/api/v1/auth/refresh/'), {
      method: 'POST',
      credentials: 'include',
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshRequest = undefined
      })
  }
  return refreshRequest
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { query, body, retryAuth = true, headers: requestHeaders, ...init } = options
  const headers = new Headers(requestHeaders)
  headers.set('Accept', 'application/json')
  let requestBody: BodyInit | undefined

  if (body instanceof FormData) {
    requestBody = body
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    requestBody = JSON.stringify(body)
  }

  const url = resolveUrl(withQuery(path, query))
  const response = await fetch(url, {
    ...init,
    headers,
    body: requestBody,
    credentials: 'include',
  })

  if (
    response.status === 401 &&
    retryAuth &&
    !import.meta.env.SSR &&
    !path.startsWith('/api/v1/auth/')
  ) {
    if (await refreshAccessToken()) {
      return request<T>(path, { ...options, retryAuth: false })
    }
  }

  const responseBody = await readBody(response)
  if (!response.ok) throw new ApiError(response.status, responseBody)
  return responseBody as T
}

export type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export async function fetchAll<T>(path: string): Promise<T[]> {
  const values: T[] = []
  let next: string | null = path
  const visited = new Set<string>()

  while (next) {
    if (visited.has(next)) throw new TypeError(`Pagination cycle detected at ${next}`)
    visited.add(next)
    const page: Paginated<T> | T[] = await request<Paginated<T> | T[]>(next)
    if (Array.isArray(page)) {
      values.push(...page)
      next = null
    } else {
      if (!Array.isArray(page.results) || !(page.next === null || typeof page.next === 'string')) {
        throw new TypeError(`Unexpected paginated API response from ${next}`)
      }
      values.push(...page.results)
      next = page.next
    }
  }
  return values
}
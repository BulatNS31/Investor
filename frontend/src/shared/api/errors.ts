export type ApiErrorBody = unknown

function messageFromBody(body: ApiErrorBody): string {
  if (typeof body !== 'object' || body === null) return 'API request failed'
  if ('detail' in body && typeof body.detail === 'string') return body.detail

  const entries = Object.entries(body)
  if (!entries.length) return 'API request failed'
  return entries
    .map(([field, value]) => {
      const messages = Array.isArray(value) ? value.map(String).join(', ') : String(value)
      return `${field}: ${messages}`
    })
    .join('; ')
}

export class ApiError extends Error {
  readonly status: number
  readonly body: ApiErrorBody

  constructor(status: number, body: ApiErrorBody) {
    super(messageFromBody(body))
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}
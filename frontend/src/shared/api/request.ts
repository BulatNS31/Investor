export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, { headers: { Accept: 'application/json' } })
  if (!response.ok) {
    throw new Error(`Запрос ${path} завершился с кодом ${response.status}`)
  }
  return response.json() as Promise<T>
}

export function unwrapList<T>(payload: T[] | { results?: T[] }): T[] {
  return Array.isArray(payload) ? payload : payload.results ?? []
}

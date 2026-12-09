import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ApiError } from '../api/errors'

export function RouteFailure() {
  const error = useRouteError()
  const notFound = (error instanceof ApiError && error.status === 404) ||
    (isRouteErrorResponse(error) && error.status === 404)
  return (
    <section className="glass rounded-2xl p-6" role="alert">
      <h1 className="text-2xl font-bold">
        {notFound ? 'Страница не найдена' : 'Не удалось загрузить данные'}
      </h1>
      <p className="mt-3 text-[var(--text-secondary)]">
        {error instanceof Error ? error.message : 'Попробуйте обновить страницу позже.'}
      </p>
    </section>
  )
}

import { Outlet, redirect } from 'react-router'
import type { Route } from '../../+types/app/layouts/AdminLayout'
import { ApiError } from '../../shared/api/errors'
import { request } from '../../shared/api/client'
import { AppShell } from './AppShell'
import { adminNav } from '../navigation/nav.config'

type CurrentUser = {
  id: number
  username: string
  email: string
  is_staff: boolean
}

export async function clientLoader({ request: navigationRequest }: Route.ClientLoaderArgs) {
  if (new URL(navigationRequest.url).pathname === '/admin/login') return null
  try {
    const user = await request<CurrentUser>('/api/v1/auth/me/')
    if (!user.is_staff) throw redirect('/admin/login')
    return null
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) throw redirect('/admin/login')
    throw error
  }
}

export default function AdminLayout() {
  return <AppShell nav={adminNav} variant="admin"><Outlet /></AppShell>
}
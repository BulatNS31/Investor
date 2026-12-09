import { Outlet, useNavigation } from 'react-router'
import { AppShell } from './AppShell'
import { siteNav } from '../navigation/nav.config'

export default function SiteLayout() {
  const navigation = useNavigation()
  return (
    <AppShell nav={siteNav} variant="site">
      {navigation.state !== 'idle' && (
        <p className="glass-pill fixed right-4 top-4 z-50 rounded-full px-4 py-2 text-sm shadow-lg" role="status" aria-live="polite">
          Загрузка страницы…
        </p>
      )}
      <Outlet />
    </AppShell>
  )
}
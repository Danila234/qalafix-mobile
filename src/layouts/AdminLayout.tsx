import {
  Outlet,
  useLocation,
} from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useSettings } from '../context/SettingsContext';

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { t } = useSettings();

  const pageNames: Record<string, string> = {
    '/': t('dashboard'),
    '/reports': t('reports'),
    '/users': t('users'),
    '/districts': t('districts'),
    '/support': t('support'),
    '/settings': t('settings'),
    '/my-profile': t('myProfile'),
  };

  const pageName =
    pageNames[pathname] ||
    (
      pathname.startsWith('/users/')
        ? t('userProfile')
        : t('workspace')
    );

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-5 backdrop-blur lg:px-8">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-gray">
              QalaFix Admin
            </span>

            <ChevronRight
              size={14}
              className="text-text-light"
            />

            <span className="font-medium text-text-dark">
              {pageName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-text-gray">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />

            {t('city')}
          </div>
        </header>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
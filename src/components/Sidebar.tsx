import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  UsersRound,
  MapPin,
  Settings2,
  ChevronsUpDown,
  MapPinned,
  Headset,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { AdminAvatar } from './UserAvatar';

export default function Sidebar() {
  const { admin } = useAuth();
  const { t } = useSettings();

  const name =
    admin?.fullName || t('administrator');

  const groups = [
    {
      title: t('workspace'),
      items: [
        {
          path: '/',
          label: t('dashboard'),
          icon: LayoutDashboard,
        },
        {
          path: '/reports',
          label: t('reports'),
          icon: ClipboardList,
        },
        {
          path: '/users',
          label: t('users'),
          icon: UsersRound,
        },
        {
          path: '/districts',
          label: t('districts'),
          icon: MapPin,
        },
        {
          path: '/support',
          label: t('support'),
          icon: Headset,
        },
      ],
    },
    {
      title: t('management'),
      items: [
        {
          path: '/settings',
          label: t('settings'),
          icon: Settings2,
        },
      ],
    },
  ];

  return (
    <aside className="sticky top-0 flex h-screen w-[244px] shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-3 px-5 py-7">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
          <MapPinned
            size={22}
            strokeWidth={1.8}
          />
        </div>

        <div>
          <div className="text-lg font-semibold tracking-tight text-text-dark">
            QalaFix
          </div>

          <div className="text-[11px] text-text-gray">
            {t('slogan')}
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {groups.map(group => (
          <section
            key={group.title}
            className="mb-8"
          >
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-light">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] ${
                      isActive
                        ? 'bg-primary-light font-semibold text-primary'
                        : 'font-medium text-text-gray hover:bg-bg hover:text-text-dark'
                    }`
                  }
                >
                  <item.icon
                    size={18}
                    strokeWidth={1.7}
                  />

                  {item.label}
                </NavLink>
              ))}
            </div>
          </section>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <NavLink
          to="/my-profile"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg p-3 transition ${
              isActive
                ? 'bg-primary-light'
                : 'hover:bg-bg'
            }`
          }
        >
          <AdminAvatar />

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-text-dark">
              {name}
            </p>

            <p className="mt-1 truncate text-[10px] text-text-gray">
              {admin?.role === 'super_admin'
                ? t('superAdmin')
                : t('administrator')}
            </p>
          </div>

          <ChevronsUpDown
            size={15}
            className="text-text-light"
          />
        </NavLink>
      </div>
    </aside>
  );
}
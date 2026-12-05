import UserAvatar from '../components/UserAvatar';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  listUsers,
  errorText,
} from '../services/adminUserStorage';
import type { AdminUser } from '../services/adminUserStorage';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../context/useTranslation';

const translations = {
  ru: {
    title: 'Пользователи',
    description: 'Зарегистрированные аккаунты',
    search: 'Имя, email, телефон или ID',
    loading: 'Загрузка…',
    user: 'Пользователь',
    district: 'Район',
    registration: 'Регистрация',
    accountType: 'Тип аккаунта',
    unnamed: 'Без имени',
    administrator: 'Администратор',
    empty: 'Пользователи не найдены',
    total: 'Всего',
    previous: 'Назад',
    next: 'Далее',
    loadError: 'Не удалось загрузить пользователей.',
    districts: {
      alatau: 'Алатауский',
      almaly: 'Алмалинский',
      auezov: 'Ауэзовский',
      bostandyk: 'Бостандыкский',
      zhetysu: 'Жетысуский',
      medeu: 'Медеуский',
      nauryzbay: 'Наурызбайский',
      turksib: 'Турксибский',
    },
  },
  kk: {
    title: 'Пайдаланушылар',
    description: 'Тіркелген есептік жазбалар',
    search: 'Аты, электрондық пошта, телефон немесе ID',
    loading: 'Жүктелуде…',
    user: 'Пайдаланушы',
    district: 'Аудан',
    registration: 'Тіркелген күні',
    accountType: 'Есептік жазба түрі',
    unnamed: 'Аты көрсетілмеген',
    administrator: 'Әкімші',
    empty: 'Пайдаланушылар табылмады',
    total: 'Барлығы',
    previous: 'Артқа',
    next: 'Келесі',
    loadError: 'Пайдаланушыларды жүктеу мүмкін болмады.',
    districts: {
      alatau: 'Алатау',
      almaly: 'Алмалы',
      auezov: 'Әуезов',
      bostandyk: 'Бостандық',
      zhetysu: 'Жетісу',
      medeu: 'Медеу',
      nauryzbay: 'Наурызбай',
      turksib: 'Түрксіб',
    },
  },
  en: {
    title: 'Users',
    description: 'Registered accounts',
    search: 'Name, email, phone number or ID',
    loading: 'Loading…',
    user: 'User',
    district: 'District',
    registration: 'Registration date',
    accountType: 'Account type',
    unnamed: 'Unnamed user',
    administrator: 'Administrator',
    empty: 'No users found',
    total: 'Total',
    previous: 'Previous',
    next: 'Next',
    loadError: 'Unable to load users.',
    districts: {
      alatau: 'Alatau',
      almaly: 'Almaly',
      auezov: 'Auezov',
      bostandyk: 'Bostandyk',
      zhetysu: 'Zhetysu',
      medeu: 'Medeu',
      nauryzbay: 'Nauryzbay',
      turksib: 'Turksib',
    },
  },
};

type DistrictKey =
  keyof typeof translations.ru.districts;

const DISTRICT_ALIASES: Record<string, DistrictKey> = {
  alatau: 'alatau',
  alatausky: 'alatau',
  алатауский: 'alatau',
  алатау: 'alatau',

  almaly: 'almaly',
  almalinsky: 'almaly',
  алмалинский: 'almaly',
  алмалы: 'almaly',

  auezov: 'auezov',
  auezovsky: 'auezov',
  ауэзовский: 'auezov',
  ауэзов: 'auezov',
  әуезов: 'auezov',

  bostandyk: 'bostandyk',
  bostandyksky: 'bostandyk',
  бостандыкский: 'bostandyk',
  бостандык: 'bostandyk',
  бостандық: 'bostandyk',

zhetysu: 'zhetysu',
zhetisu: 'zhetysu',
zhetysusky: 'zhetysu',
жетысуский: 'zhetysu',
жетысу: 'zhetysu',
жетісу: 'zhetysu',
  medeu: 'medeu',
  medeusky: 'medeu',
  медеуский: 'medeu',
  медеу: 'medeu',

  nauryzbay: 'nauryzbay',
  nauryzbaysky: 'nauryzbay',
  наурызбайский: 'nauryzbay',
  наурызбай: 'nauryzbay',

  turksib: 'turksib',
  turksibsky: 'turksib',
  турксибский: 'turksib',
  турксиб: 'turksib',
  түрксіб: 'turksib',
};

const PAGE_SIZE = 20;

export default function Users() {
  const { language } = useSettings();

  const {
    locale,
    formatNumber,
  } = useTranslation();

  const t = translations[language];

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const localizeDistrict = (
    value: string | null | undefined
  ): string => {
    if (!value?.trim()) {
      return '—';
    }

    const normalized = value
      .trim()
      .toLowerCase()
      .replace(/\s+(район|ауданы|district)$/i, '')
      .trim();

    const key = DISTRICT_ALIASES[normalized];

    return key
      ? t.districts[key]
      : value;
  };

  const formatRegistrationDate = (
    value: string
  ): string => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return date.toLocaleDateString(locale, {
      timeZone: 'Asia/Almaty',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    const timer = setTimeout(() => {
      listUsers(search, page)
        .then((data) => {
          if (active) {
            setUsers(data.users);
            setTotal(data.total);
          }
        })
        .catch((e) => {
          if (active) {
            setError(errorText(e));
          }
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, page]);

  return (
    <div className="admin-page space-y-5">
      <h1 className="page-title">
        {t.title}
      </h1>

      <p className="page-description">
        {t.description}
      </p>

      <input
        className="field w-full"
        value={search}
        placeholder={t.search}
        aria-label={t.search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
      />

      <div className="panel overflow-x-auto">
        {loading ? (
          <p className="empty-state">
            {t.loading}
          </p>
        ) : error ? (
          <p
            role="alert"
            className="p-5 text-error"
          >
            {language === 'ru'
              ? error
              : t.loadError}
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                {[
                  t.user,
                  t.district,
                  t.registration,
                  t.accountType,
                ].map((title) => (
                  <th
                    key={title}
                    className="table-heading text-left"
                  >
                    {title}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-t border-border"
                >
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={user} />

                      <div className="min-w-0">
                        <Link
                          className="text-primary font-medium"
                          to={`/users/${user.id}`}
                        >
                          {user.name || t.unnamed}
                        </Link>

                        <div className="text-text-gray">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="table-cell">
                    {localizeDistrict(user.district)}
                  </td>

                  <td className="table-cell">
                    {formatRegistrationDate(
                      user.created_at
                    )}
                  </td>

                  <td className="table-cell">
                    {user.protected
                      ? t.administrator
                      : t.user}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!loading &&
          !error &&
          !users.length && (
            <p className="empty-state">
              {t.empty}
            </p>
          )}

        <div className="p-4 flex justify-between items-center">
          <span>
            {t.total}: {formatNumber(total)}
          </span>

          <div className="flex gap-2">
            <button
              className="btn"
              disabled={loading || page === 0}
              onClick={() =>
                setPage((p) => p - 1)
              }
            >
              {t.previous}
            </button>

            <button
              className="btn"
              disabled={
                loading ||
                (page + 1) * PAGE_SIZE >= total
              }
              onClick={() =>
                setPage((p) => p + 1)
              }
            >
              {t.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
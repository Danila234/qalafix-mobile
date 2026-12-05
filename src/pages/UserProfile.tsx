import UserAvatar from '../components/UserAvatar';
import {
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  getUserDetail,
  deleteUser,
  errorText,
} from '../services/adminUserStorage';
import type { UserDetail } from '../services/adminUserStorage';
import { useSettings } from '../context/SettingsContext';
import { useTranslation } from '../context/useTranslation';

const translations = {
  ru: {
    back: 'К списку пользователей',
    title: 'Профиль пользователя',
    loading: 'Загрузка…',
    unnamed: 'Без имени',
    reports: 'Обращения',
    resolved: 'Решено',
    points: 'Баллы',
    recentReports: 'Последние обращения (до 50)',
    noReports: 'Обращений нет',
    accountDeletion: 'Удаление аккаунта',
    protectedAccount: 'Аккаунт администратора защищён от удаления.',
    deletionDescription: 'Аккаунт удаляется без восстановления. Обращения и комментарии сохраняются без имени автора.',
    deletionReason: 'Причина удаления',
    confirmDeletion: 'Подтверждаю удаление аккаунта',
    deleting: 'Удаление…',
    deleteAccount: 'Удалить аккаунт',
    loadError: 'Не удалось загрузить профиль пользователя.',
    deleteError: 'Не удалось удалить аккаунт.',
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
    back: 'Пайдаланушылар тізіміне оралу',
    title: 'Пайдаланушы профилі',
    loading: 'Жүктелуде…',
    unnamed: 'Аты көрсетілмеген',
    reports: 'Өтініштер',
    resolved: 'Шешілді',
    points: 'Ұпайлар',
    recentReports: 'Соңғы өтініштер (50-ге дейін)',
    noReports: 'Өтініштер жоқ',
    accountDeletion: 'Есептік жазбаны жою',
    protectedAccount: 'Әкімшінің есептік жазбасы жоюдан қорғалған.',
    deletionDescription: 'Есептік жазба қалпына келтіру мүмкіндігінсіз жойылады. Өтініштер мен пікірлер автордың аты-жөнінсіз сақталады.',
    deletionReason: 'Жою себебі',
    confirmDeletion: 'Есептік жазбаны жоюды растаймын',
    deleting: 'Жойылуда…',
    deleteAccount: 'Есептік жазбаны жою',
    loadError: 'Пайдаланушы профилін жүктеу мүмкін болмады.',
    deleteError: 'Есептік жазбаны жою мүмкін болмады.',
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
    back: 'Back to users',
    title: 'User profile',
    loading: 'Loading…',
    unnamed: 'Unnamed user',
    reports: 'Reports',
    resolved: 'Resolved',
    points: 'Points',
    recentReports: 'Recent reports (up to 50)',
    noReports: 'No reports',
    accountDeletion: 'Account deletion',
    protectedAccount: 'The administrator account is protected from deletion.',
    deletionDescription: 'The account will be permanently deleted. Reports and comments will remain without the author’s name.',
    deletionReason: 'Reason for deletion',
    confirmDeletion: 'I confirm the account deletion',
    deleting: 'Deleting…',
    deleteAccount: 'Delete account',
    loadError: 'Unable to load the user profile.',
    deleteError: 'Unable to delete the account.',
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

type ProfileError = {
  type: 'loadError' | 'deleteError';
  message: string;
};

export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { language } = useSettings();
  const { formatNumber } = useTranslation();

  const t = translations[language];

  const [user, setUser] =
    useState<UserDetail | null>(null);

  const [error, setError] =
    useState<ProfileError | null>(null);

  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const lock = useRef(false);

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

  const errorMessage = error
    ? language === 'ru'
      ? error.message || t[error.type]
      : t[error.type]
    : '';

  useEffect(() => {
    let active = true;

    setUser(null);
    setError(null);
    setReason('');
    setConfirm(false);

    if (id) {
      getUserDetail(id)
        .then((u) => {
          if (active) {
            setUser(u);
          }
        })
        .catch((e) => {
          if (active) {
            setError({
              type: 'loadError',
              message: errorText(e),
            });
          }
        });
    }

    return () => {
      active = false;
    };
  }, [id]);

  async function remove() {
    if (
      !user ||
      user.id !== id ||
      user.protected ||
      !confirm ||
      reason.trim().length < 3 ||
      lock.current
    ) {
      return;
    }

    lock.current = true;

    setBusy(true);
    setError(null);

    try {
      await deleteUser(
        user.id,
        reason.trim()
      );

      navigate('/users', {
        replace: true,
      });
    } catch (e) {
      setError({
        type: 'deleteError',
        message: errorText(e),
      });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="admin-page space-y-5">
      <Link
        to="/users"
        className="text-primary"
      >
        ← {t.back}
      </Link>

      <h1 className="page-title">
        {t.title}
      </h1>

      {errorMessage && (
        <p
          role="alert"
          className="text-error"
        >
          {errorMessage}
        </p>
      )}

      {!user && !error && (
        <p>{t.loading}</p>
      )}

      {user && user.id === id && (
        <>
          <div className="panel p-5 space-y-2">
            <UserAvatar
              user={user}
              large
            />

            <h2 className="text-xl font-semibold">
              {user.name || t.unnamed}
            </h2>

            <p>{user.email || '—'}</p>

            <p>{user.phone || '—'}</p>

            <p>
              {localizeDistrict(user.district)}
            </p>

            <p className="text-text-gray text-xs break-all">
              {user.id}
            </p>

            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                {
                  label: t.reports,
                  value: user.total,
                },
                {
                  label: t.resolved,
                  value: user.resolved,
                },
                {
                  label: t.points,
                  value:
                    user.total * 10 +
                    user.resolved * 25,
                },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-2xl font-semibold">
                    {formatNumber(value)}
                  </p>

                  <p className="text-text-gray">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-5 space-y-3">
            <h2 className="panel-title">
              {t.recentReports}
            </h2>

            {user.reports.map((report) => (
              <Link
                key={report.id}
                to={`/reports?id=${report.id}`}
                className="block border-t border-border pt-3"
              >
                <p className="text-primary">
                  {report.title}
                </p>

                <p className="text-sm text-text-gray">
                  {report.address}
                </p>
              </Link>
            ))}

            {!user.reports.length && (
              <p>{t.noReports}</p>
            )}
          </div>

          <div className="panel p-5 space-y-3">
            <h2 className="font-semibold text-error">
              {t.accountDeletion}
            </h2>

            {user.protected ? (
              <p>
                {t.protectedAccount}
              </p>
            ) : (
              <>
                <p className="text-sm text-text-gray">
                  {t.deletionDescription}
                </p>

                <label className="block">
                  {t.deletionReason}

                  <textarea
                    className="field w-full mt-2"
                    rows={4}
                    maxLength={500}
                    value={reason}
                    disabled={busy}
                    onChange={(e) =>
                      setReason(e.target.value)
                    }
                  />
                </label>

                <label className="flex gap-2 items-center">
                  <input
                    type="checkbox"
                    checked={confirm}
                    disabled={busy}
                    onChange={(e) =>
                      setConfirm(e.target.checked)
                    }
                  />

                  {t.confirmDeletion}
                </label>

                <button
                  className="rounded-lg bg-error text-white px-4 py-2 disabled:opacity-50"
                  disabled={
                    busy ||
                    !confirm ||
                    reason.trim().length < 3
                  }
                  onClick={remove}
                >
                  {busy
                    ? t.deleting
                    : t.deleteAccount}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
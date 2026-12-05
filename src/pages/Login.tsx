import {
  useState,
  type FormEvent,
} from 'react';
import {
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const translations = {
  ru: {
    panel: 'Административная панель',
    title: 'Вход в систему',
    description: 'Войдите в аккаунт администратора',
    email: 'Электронная почта',
    password: 'Пароль',
    passwordPlaceholder: 'Введите пароль',
    hide: 'Скрыть',
    show: 'Показать',
    signIn: 'Войти',
    signingIn: 'Выполняется вход...',
    emptyFields: 'Заполните все поля.',
    accessDenied: 'У этого аккаунта нет доступа к административной панели.',
    invalidCredentials: 'Неверная электронная почта или пароль.',
    loginError: 'Не удалось выполнить вход. Попробуйте снова.',
    accessInfo: 'Доступ предоставляется только авторизованным сотрудникам QalaFix.',
    city: 'Алматы, Казахстан',
    language: 'Язык интерфейса',
  },
  kk: {
    panel: 'Әкімшілік панель',
    title: 'Жүйеге кіру',
    description: 'Әкімші есептік жазбасына кіріңіз',
    email: 'Электрондық пошта',
    password: 'Құпиясөз',
    passwordPlaceholder: 'Құпиясөзді енгізіңіз',
    hide: 'Жасыру',
    show: 'Көрсету',
    signIn: 'Кіру',
    signingIn: 'Кіру орындалуда...',
    emptyFields: 'Барлық өрістерді толтырыңыз.',
    accessDenied: 'Бұл есептік жазбаның әкімшілік панельге кіруге рұқсаты жоқ.',
    invalidCredentials: 'Электрондық пошта немесе құпиясөз қате.',
    loginError: 'Жүйеге кіру мүмкін болмады. Қайталап көріңіз.',
    accessInfo: 'Қолжетімділік тек QalaFix жүйесінің рұқсаты бар қызметкерлеріне беріледі.',
    city: 'Алматы, Қазақстан',
    language: 'Интерфейс тілі',
  },
  en: {
    panel: 'Administration panel',
    title: 'Sign in',
    description: 'Sign in to your administrator account',
    email: 'Email address',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    hide: 'Hide',
    show: 'Show',
    signIn: 'Sign in',
    signingIn: 'Signing in...',
    emptyFields: 'Please complete all fields.',
    accessDenied: 'This account does not have access to the administration panel.',
    invalidCredentials: 'Incorrect email address or password.',
    loginError: 'Unable to sign in. Please try again.',
    accessInfo: 'Access is restricted to authorized QalaFix staff.',
    city: 'Almaty, Kazakhstan',
    language: 'Interface language',
  },
};

type LoginError =
  | 'emptyFields'
  | 'accessDenied'
  | 'invalidCredentials'
  | 'loginError';

const LANGUAGES = [
  { id: 'ru' as const, label: 'Русский' },
  { id: 'kk' as const, label: 'Қазақша' },
  { id: 'en' as const, label: 'English' },
];

export default function Login() {
  const navigate = useNavigate();

  const {
    login,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const {
    language,
    setLanguage,
  } = useSettings();

  const t = translations[language];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState<LoginError | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting || isLoading) {
      return;
    }

    setError(null);

    if (!email.trim() || !password) {
      setError('emptyFields');
      return;
    }

    setSubmitting(true);

    try {
      await login(email, password);

      navigate('/', { replace: true });
    } catch (loginError) {
      if (
        loginError instanceof Error &&
        loginError.message === 'ADMIN_ACCESS_DENIED'
      ) {
        setError('accessDenied');
      } else if (
        loginError instanceof Error &&
        loginError.message === 'INVALID_CREDENTIALS'
      ) {
        setError('invalidCredentials');
      } else {
        setError('loginError');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white shadow-sm">
            Q
          </div>

          <h1 className="text-3xl font-bold text-primary">
            QalaFix
          </h1>

          <p className="mt-2 text-sm text-text-gray">
            {t.panel}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          <h2 className="text-xl font-bold text-text-dark">
            {t.title}
          </h2>

          <p className="mb-7 mt-2 text-sm text-text-gray">
            {t.description}
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-text-dark"
              >
                {t.email}
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={event =>
                  setEmail(event.target.value)
                }
                autoComplete="username"
                placeholder="admin@example.com"
                disabled={submitting}
                required
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-dark outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-text-dark"
              >
                {t.password}
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={event =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  placeholder={t.passwordPlaceholder}
                  disabled={submitting}
                  required
                  className="w-full rounded-xl border border-border bg-surface py-3 pl-4 pr-24 text-sm text-text-dark outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />

                <button
                  type="button"
                  aria-pressed={showPassword}
                  onClick={() =>
                    setShowPassword(
                      previous => !previous
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-primary"
                >
                  {showPassword
                    ? t.hide
                    : t.show}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error"
              >
                {t[error]}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              )}

              {submitting
                ? t.signingIn
                : t.signIn}
            </button>
          </form>

          <div className="mt-7 border-t border-border pt-5 text-center">
            <p className="text-xs leading-relaxed text-text-light">
              {t.accessInfo}
            </p>
          </div>
        </div>

        <div
          aria-label={t.language}
          className="mt-6 flex items-center justify-center gap-2"
        >
          {LANGUAGES.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={language === item.id}
              onClick={() => setLanguage(item.id)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                language === item.id
                  ? 'bg-primary-light text-primary'
                  : 'text-text-gray hover:bg-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="mt-5 text-center text-xs text-text-light">
          © {new Date().getFullYear()} QalaFix. {t.city}.
        </p>
      </div>
    </div>
  );
}
import {
  Sun,
  Moon,
  Languages,
  CheckCircle2,
  Circle,
  Info,
} from 'lucide-react';
import {
  useSettings,
} from '../context/SettingsContext';
import type {
  Language,
} from '../context/SettingsContext';

const THEMES = [
  {
    id: 'light' as const,
    icon: Sun,
    background: '#F7F8FA',
    surface: '#FFFFFF',
    border: '#E3E7ED',
  },
  {
    id: 'dark' as const,
    icon: Moon,
    background: '#12161D',
    surface: '#1C222C',
    border: '#303947',
  },
];

const LANGUAGES: {
  id: Language;
  name: string;
}[] = [
  {
    id: 'ru',
    name: 'Русский',
  },
  {
    id: 'kk',
    name: 'Қазақша',
  },
  {
    id: 'en',
    name: 'English',
  },
];

function ThemePreview({
  mode,
}: {
  mode: typeof THEMES[number];
}) {
  return (
    <div
      className="flex h-32 gap-2 overflow-hidden rounded-lg border p-2"
      style={{
        background: mode.background,
        borderColor: mode.border,
      }}
    >
      <div
        className="flex w-1/4 flex-col gap-2 rounded-md p-2"
        style={{
          background: mode.surface,
        }}
      >
        <div className="h-3 w-3 rounded bg-[#1565C0]" />

        {[1, 2, 3, 4].map(item => (
          <div
            key={item}
            className="h-1.5 rounded-full"
            style={{
              background: mode.border,
            }}
          />
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div
          className="h-4 rounded-md"
          style={{
            background: mode.surface,
          }}
        />

        <div className="grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map(item => (
            <div
              key={item}
              className="h-7 rounded-md"
              style={{
                background: mode.surface,
              }}
            />
          ))}
        </div>

        <div
          className="flex flex-1 flex-col justify-center gap-2 rounded-md p-2"
          style={{
            background: mode.surface,
          }}
        >
          {[70, 90, 55].map(width => (
            <div
              key={width}
              className="h-1.5 rounded-full"
              style={{
                width: `${width}%`,
                background: mode.border,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const {
    theme,
    language,
    setTheme,
    setLanguage,
    t,
  } = useSettings();

  return (
    <div className="admin-page space-y-6">
      <div>
        <h1 className="page-title">
          {t('settings')}
        </h1>

        <p className="page-description">
          {t('settingsDescription')}
        </p>
      </div>

      <section className="panel max-w-4xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Sun size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-text-dark">
              {t('appearance')}
            </h2>

            <p className="mt-1 text-xs text-text-gray">
              {t('appearanceDescription')}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {THEMES.map(item => {
            const selected = theme === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setTheme(item.id)}
                className={`rounded-xl border-2 p-3 text-left transition ${
                  selected
                    ? 'border-primary bg-primary-light/40'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                <ThemePreview mode={item} />

                <div className="mt-4 flex items-center gap-2">
                  <item.icon
                    size={18}
                    className="text-text-gray"
                  />

                  <span className="flex-1 text-sm font-medium text-text-dark">
                    {t(item.id)}
                  </span>

                  {selected ? (
                    <CheckCircle2
                      size={18}
                      className="text-primary"
                    />
                  ) : (
                    <Circle
                      size={18}
                      className="text-text-light"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel max-w-4xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Languages size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-text-dark">
              {t('language')}
            </h2>

            <p className="mt-1 text-xs text-text-gray">
              {t('languageDescription')}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {LANGUAGES.map(item => {
            const selected = language === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setLanguage(item.id)}
                className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                  selected
                    ? 'border-primary bg-primary-light/40'
                    : 'border-border hover:bg-bg'
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-light text-sm font-semibold text-primary">
                  {item.id.toUpperCase()}
                </div>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-text-dark">
                    {item.name}
                  </p>
                </div>

                {selected ? (
                  <CheckCircle2
                    size={20}
                    className="text-primary"
                  />
                ) : (
                  <Circle
                    size={20}
                    className="text-text-light"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel max-w-4xl p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Info size={21} />
          </div>

          <h2 className="font-semibold text-text-dark">
            {t('about')}
          </h2>
        </div>

        <div className="divide-y divide-border">
          {[
            [t('serviceName'), 'QalaFix'],
            [t('location'), t('city')],
            [t('timezone'), 'UTC+5'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-4 text-sm"
            >
              <span className="text-text-gray">
                {label}
              </span>

              <span className="font-medium text-text-dark">
                {value}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-text-gray">
        <CheckCircle2
          size={16}
          className="text-success"
        />

        {t('autoSave')}
      </div>
    </div>
  );
}
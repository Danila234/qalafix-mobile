import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { ReactNode } from 'react';

export type Language = 'ru' | 'kk' | 'en';
export type Theme = 'light' | 'dark';

const translations = {
  ru: {
    workspace: 'Рабочее пространство',
    management: 'Управление',
    dashboard: 'Обзор',
    reports: 'Обращения',
    users: 'Пользователи',
    districts: 'Районы',
    support: 'Поддержка',
    settings: 'Настройки',
    myProfile: 'Мой профиль',
    userProfile: 'Профиль пользователя',
    city: 'Алматы, Казахстан',
    slogan: 'Управление городом',
    administrator: 'Администратор',
    superAdmin: 'Главный администратор',
    settingsDescription: 'Персонализация панели управления',
    appearance: 'Оформление интерфейса',
    appearanceDescription: 'Выберите тему оформления панели управления',
    language: 'Язык интерфейса',
    languageDescription: 'Выберите предпочтительный язык',
    light: 'Светлая',
    dark: 'Тёмная',
    about: 'О сервисе',
    serviceName: 'Название сервиса',
    location: 'Город',
    timezone: 'Часовой пояс',
    autoSave: 'Настройки сохраняются автоматически',
    profileDescription: 'Учётная запись администратора',
    accountDetails: 'Данные аккаунта',
    fullName: 'Полное имя',
    email: 'Электронная почта',
    role: 'Роль',
    loading: 'Загрузка...',
    notSpecified: 'Не указано',
    loadError: 'Не удалось загрузить данные аккаунта',
  },
  kk: {
    workspace: 'Жұмыс кеңістігі',
    management: 'Басқару',
    dashboard: 'Шолу',
    reports: 'Өтініштер',
    users: 'Пайдаланушылар',
    districts: 'Аудандар',
    support: 'Қолдау',
    settings: 'Баптаулар',
    myProfile: 'Менің профилім',
    userProfile: 'Пайдаланушы профилі',
    city: 'Алматы, Қазақстан',
    slogan: 'Қаланы басқару',
    administrator: 'Әкімші',
    superAdmin: 'Бас әкімші',
    settingsDescription: 'Басқару панелін жекелендіру',
    appearance: 'Интерфейс көрінісі',
    appearanceDescription: 'Басқару панелінің тақырыбын таңдаңыз',
    language: 'Интерфейс тілі',
    languageDescription: 'Қалаған тілді таңдаңыз',
    light: 'Ашық',
    dark: 'Қараңғы',
    about: 'Сервис туралы',
    serviceName: 'Сервис атауы',
    location: 'Қала',
    timezone: 'Уақыт белдеуі',
    autoSave: 'Баптаулар автоматты түрде сақталады',
    profileDescription: 'Әкімшінің есептік жазбасы',
    accountDetails: 'Есептік жазба деректері',
    fullName: 'Толық аты-жөні',
    email: 'Электрондық пошта',
    role: 'Рөл',
    loading: 'Жүктелуде...',
    notSpecified: 'Көрсетілмеген',
    loadError: 'Есептік жазба деректерін жүктеу мүмкін болмады',
  },
  en: {
    workspace: 'Workspace',
    management: 'Management',
    dashboard: 'Overview',
    reports: 'Reports',
    users: 'Users',
    districts: 'Districts',
    support: 'Support',
    settings: 'Settings',
    myProfile: 'My profile',
    userProfile: 'User profile',
    city: 'Almaty, Kazakhstan',
    slogan: 'City management',
    administrator: 'Administrator',
    superAdmin: 'Super administrator',
    settingsDescription: 'Personalize your administration panel',
    appearance: 'Appearance',
    appearanceDescription: 'Choose your administration panel theme',
    language: 'Interface language',
    languageDescription: 'Choose your preferred language',
    light: 'Light',
    dark: 'Dark',
    about: 'About the service',
    serviceName: 'Service name',
    location: 'City',
    timezone: 'Time zone',
    autoSave: 'Settings are saved automatically',
    profileDescription: 'Administrator account',
    accountDetails: 'Account details',
    fullName: 'Full name',
    email: 'Email address',
    role: 'Role',
    loading: 'Loading...',
    notSpecified: 'Not specified',
    loadError: 'Unable to load account details',
  },
};

type TranslationKey = keyof typeof translations.ru;

type SettingsContextType = {
  language: Language;
  theme: Theme;
  isDark: boolean;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  t: (key: TranslationKey) => string;
};

const LANGUAGE_KEY = 'qalafix-admin-language';
const THEME_KEY = 'qalafix-admin-theme';

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
}

function getInitialLanguage(): Language {
  const value = readStorage(LANGUAGE_KEY);

  return value === 'ru' ||
    value === 'kk' ||
    value === 'en'
    ? value
    : 'ru';
}

function getInitialTheme(): Theme {
  return readStorage(THEME_KEY) === 'dark'
    ? 'dark'
    : 'light';
}

const SettingsContext =
  createContext<SettingsContextType | null>(null);

export function SettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguage] =
    useState<Language>(getInitialLanguage);

  const [theme, setTheme] =
    useState<Theme>(getInitialTheme);

  const isDark = theme === 'dark';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    document.documentElement.style.colorScheme = theme;

    writeStorage(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;

    writeStorage(LANGUAGE_KEY, language);
  }, [language]);

  const t = (key: TranslationKey) =>
    translations[language][key];

  return (
    <SettingsContext.Provider
      value={{
        language,
        theme,
        isDark,
        setLanguage,
        setTheme,
        t,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      'SettingsProvider is missing'
    );
  }

  return context;
}
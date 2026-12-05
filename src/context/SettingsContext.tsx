import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import {
    darkColors,
    lightColors,
    type ThemeColors,
} from '../theme/colors';

export type AppTheme = 'light' | 'dark';
export type AppLanguage = 'ru' | 'kk' | 'en';

type AppSettings = {
  theme: AppTheme;
  language: AppLanguage;
};

type SettingsContextType = {
  theme: AppTheme;
  language: AppLanguage;
  colors: ThemeColors;
  isDark: boolean;
  isLoaded: boolean;
  setTheme: (theme: AppTheme) => void;
  setLanguage: (language: AppLanguage) => void;
  toggleTheme: () => void;
  toggleLanguage: () => void;
};

const STORAGE_KEY = '@qalafix_app_settings';

const defaultSettings: AppSettings = {
  theme: 'light',
  language: 'ru',
};

const SettingsContext =
  createContext<SettingsContextType | undefined>(
    undefined
  );

export function SettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] =
    useState<AppSettings>(defaultSettings);

  const [isLoaded, setIsLoaded] =
    useState(false);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const stored =
          await AsyncStorage.getItem(STORAGE_KEY);

        if (stored && active) {
          const parsed = JSON.parse(stored);

          setSettings({
            theme:
              parsed.theme === 'dark'
                ? 'dark'
                : 'light',
            language:
              parsed.language === 'kk' ||
              parsed.language === 'en'
                ? parsed.language
                : 'ru',
          });
        }
      } catch (error) {
        console.error(
          'Ошибка загрузки настроек:',
          error
        );
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings)
    ).catch((error) => {
      console.error(
        'Ошибка сохранения настроек:',
        error
      );
    });
  }, [settings, isLoaded]);

  const setTheme = (theme: AppTheme) => {
    setSettings((previous) => ({
      ...previous,
      theme,
    }));
  };

  const setLanguage = (language: AppLanguage) => {
    setSettings((previous) => ({
      ...previous,
      language,
    }));
  };

  const toggleTheme = () => {
    setSettings((previous) => ({
      ...previous,
      theme:
        previous.theme === 'light'
          ? 'dark'
          : 'light',
    }));
  };

  const toggleLanguage = () => {
    setSettings((previous) => ({
      ...previous,
      language:
        previous.language === 'ru'
          ? 'kk'
          : previous.language === 'kk'
            ? 'en'
            : 'ru',
    }));
  };

  const isDark = settings.theme === 'dark';

  return (
    <SettingsContext.Provider
      value={{
        theme: settings.theme,
        language: settings.language,
        colors: isDark
          ? darkColors
          : lightColors,
        isDark,
        isLoaded,
        setTheme,
        setLanguage,
        toggleTheme,
        toggleLanguage,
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
      'useSettings requires SettingsProvider'
    );
  }

  return context;
}
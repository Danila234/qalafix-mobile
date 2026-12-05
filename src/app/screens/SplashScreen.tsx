import { useAuth } from '@/context/AuthContext';
import {
  fontSize,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import {
  usePathname,
  useRouter,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  useEffect,
  useMemo,
  useRef,
} from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

const translations = {
  ru: {
    slogan: 'Увидел. Сообщил. Исправлено.',
    version: 'QalaFix, версия 1.0.0',
  },
  kk: {
    slogan: 'Байқадың. Хабарладың. Шешілді.',
    version: 'QalaFix, 1.0.0 нұсқасы',
  },
  en: {
    slogan: 'See it. Report it. Fix it.',
    version: 'QalaFix, version 1.0.0',
  },
};

export default function SplashScreen() {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    isLoading,
    isRecoveringPassword,
  } = useAuth();

  const {
    colors,
    language,
    isDark,
    isLoaded,
  } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const navigationRef = useRef(false);

  const isAuthenticated = !!user;

  const isSplashRoute =
    pathname === '/' ||
    pathname === '/screens/SplashScreen';

  useEffect(() => {
    if (!isSplashRoute) {
      navigationRef.current = false;
      return;
    }

    if (
      !isLoaded ||
      isLoading ||
      navigationRef.current
    ) {
      return;
    }

    const timer = setTimeout(() => {
      if (navigationRef.current) {
        return;
      }

      navigationRef.current = true;

      if (isRecoveringPassword) {
        router.replace('/reset-password');
        return;
      }

      if (isAuthenticated) {
        router.replace('/(tabs)');
        return;
      }

      router.replace(
        '/screens/OnboardingScreen'
      );
    }, 2000);

    return () => clearTimeout(timer);
  }, [
    router,
    pathname,
    isSplashRoute,
    isLoaded,
    isLoading,
    isAuthenticated,
    isRecoveringPassword,
  ]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.center}>
        <View style={styles.logoBox}>
          <Ionicons
            name="location"
            size={32}
            color={colors.primary}
          />
        </View>

        <Text style={styles.logoText}>
          QalaFix
        </Text>

        <Text style={styles.slogan}>
          {t.slogan}
        </Text>
      </View>

      <Text style={styles.version}>
        {t.version}
      </Text>
    </View>
  );
}

const createStyles = (
  colors: ThemeColors,
  isDark: boolean
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark
        ? colors.background
        : colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    center: {
      alignItems: 'center',
      paddingHorizontal: 24,
    },

    logoBox: {
      width: 72,
      height: 72,
      borderRadius: 20,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },

    logoText: {
      fontSize: 42,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 10,
    },

    slogan: {
      fontSize: fontSize.md,
      color: '#FFFFFF',
      textAlign: 'center',
      opacity: 0.9,
    },

    version: {
      position: 'absolute',
      bottom: 40,
      fontSize: fontSize.xs,
      color: '#FFFFFF',
      opacity: 0.7,
    },
  });
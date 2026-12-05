import { AlertProvider } from '@/context/AlertContext';
import {
  AuthProvider,
  useAuth,
} from '@/context/AuthContext';
import {
  SettingsProvider,
  useSettings,
} from '@/context/SettingsContext';
import { initializeNotifications } from '@/services/pushNotifications';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { NavigationBar } from 'expo-navigation-bar';
import {
  Stack,
  usePathname,
  useRootNavigationState,
  useRouter,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import {
  useEffect,
  useMemo,
} from 'react';
import {
  Platform,
  View,
} from 'react-native';

function RootNavigator() {
  const router = useRouter();

  const pathname = usePathname();

  const navigationState =
    useRootNavigationState();

  const {
    colors,
    isDark,
    isLoaded,
  } = useSettings();

  const {
    user,
    isLoading,
    isRecoveringPassword,
  } = useAuth();

  const isAuthenticated =
    !isLoading &&
    !!user &&
    !isRecoveringPassword;

  const isGuest =
    !isLoading &&
    !user &&
    !isRecoveringPassword;

  const isLoginRoute =
    pathname === '/screens/LoginScreen';

  const isRegisterRoute =
    pathname === '/screens/RegisterScreen';

  const isOnboardingRoute =
    pathname === '/screens/OnboardingScreen';

  const isVerifyRecoveryRoute =
    pathname === '/screens/VerifyRecoveryScreen';

  const isResetPasswordRoute =
    pathname === '/reset-password';

  const isGuestRoute =
    isLoginRoute ||
    isRegisterRoute ||
    isOnboardingRoute;

  const canAccessGuestScreens =
    !isRecoveringPassword &&
    (
      isGuest ||
      (
        isLoading &&
        isGuestRoute
      )
    );

  const navigationTheme = useMemo(() => {
    const baseTheme = isDark
      ? DarkTheme
      : DefaultTheme;

    return {
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.white,
        text: colors.textDark,
        border: colors.border,
        notification: colors.error,
      },
    };
  }, [colors, isDark]);

  useEffect(() => {
    initializeNotifications().catch(
      (error) => {
        console.error(
          'Ошибка инициализации уведомлений:',
          error
        );
      }
    );
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    SystemUI.setBackgroundColorAsync(
      colors.background
    ).catch((error) => {
      console.error(
        'Ошибка изменения системного фона:',
        error
      );
    });
  }, [
    colors.background,
    isLoaded,
  ]);

  useEffect(() => {
    if (
      !navigationState?.key ||
      !isLoaded ||
      isLoading
    ) {
      return;
    }

    if (isRecoveringPassword) {
      if (
        !isResetPasswordRoute &&
        !isVerifyRecoveryRoute
      ) {
        router.replace('/reset-password');
      }

      return;
    }

    if (
      isAuthenticated &&
      isGuestRoute
    ) {
      router.replace('/(tabs)');
    }
  }, [
    navigationState?.key,
    isLoaded,
    isLoading,
    isRecoveringPassword,
    isAuthenticated,
    isGuestRoute,
    isResetPasswordRoute,
    isVerifyRecoveryRoute,
    router,
  ]);

  if (!isLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor:
            colors.background,
        }}
      />
    );
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <View
        style={{
          flex: 1,
          backgroundColor:
            colors.background,
        }}
      >
        <StatusBar
          style={
            isDark
              ? 'light'
              : 'dark'
          }
        />

        {Platform.OS === 'android' && (
          <NavigationBar
            style={
              isDark
                ? 'dark'
                : 'light'
            }
          />
        )}

        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor:
                colors.background,
            },
          }}
        >
          <Stack.Screen
            name="index"
          />

          <Stack.Screen
            name="screens/SplashScreen"
          />

          <Stack.Screen
            name="(auth)/callback"
            options={{
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="(auth)/reset-password"
            options={{
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="screens/VerifyEmailScreen"
            options={{
              gestureEnabled: false,
              animation: 'slide_from_right',
            }}
          />

          <Stack.Screen
            name="screens/VerifyRecoveryScreen"
            options={{
              gestureEnabled: false,
              animation: 'slide_from_right',
            }}
          />

          <Stack.Protected
            guard={
              canAccessGuestScreens
            }
          >
            <Stack.Screen
              name="screens/OnboardingScreen"
            />

            <Stack.Screen
              name="screens/LoginScreen"
            />

            <Stack.Screen
              name="screens/RegisterScreen"
            />
          </Stack.Protected>

          <Stack.Protected
            guard={isAuthenticated}
          >
            <Stack.Screen
              name="(tabs)"
            />

            <Stack.Screen
              name="screens/CreateReportScreen"
              options={{
                presentation: 'modal',
              }}
            />

            <Stack.Screen
              name="screens/ReportDetailScreen"
            />

            <Stack.Screen
              name="screens/SelectLocationScreen"
            />

            <Stack.Screen
              name="screens/StatisticsScreen"
            />

            <Stack.Screen
              name="screens/SettingsScreen"
            />

            <Stack.Screen
              name="screens/PrivacyPolicyScreen"
              options={{
                animation: 'slide_from_right',
              }}
            />

            <Stack.Screen
              name="screens/AboutScreen"
              options={{
                animation: 'slide_from_right',
              }}
            />

            <Stack.Screen
              name="screens/SupportScreen"
              options={{
                animation: 'slide_from_right',
              }}
            />

            <Stack.Screen
              name="screens/MyComplaintsScreen"
              options={{
                animation: 'slide_from_right',
              }}
            />

            <Stack.Screen
              name="screens/DeleteAccountScreen"
              options={{
                animation: 'slide_from_right',
              }}
            />
          </Stack.Protected>
        </Stack>
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <AlertProvider>
          <RootNavigator />
        </AlertProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
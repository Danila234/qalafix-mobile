
import Card from '@/components/Card';
import { useQalaAlert } from '@/context/AlertContext';
import {
  getSystemNotificationsEnabled,
  hasNotificationPermission,
  requestNotificationPermission,
  setSystemNotificationsEnabled,
} from '@/services/pushNotifications';
import {
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  AppState,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    settings: 'Настройки',
    appSettings: 'Настройки приложения',
    language: 'Язык',
    languageValue: 'Русский',
    notifications: 'Уведомления',
    theme: 'Тема оформления',
    light: 'Светлая',
    dark: 'Тёмная',
    supportPrivacy: 'Поддержка и конфиденциальность',
    privacy: 'Политика конфиденциальности',
    about: 'О QalaFix',
    support: 'Помощь и поддержка',
    account: 'Управление аккаунтом',
    deleteAccount: 'Удалить аккаунт',
    version: 'QalaFix, версия 1.0.0',
    notificationsDisabled: 'Уведомления отключены',
    permissionMessage: 'Разрешите отправку уведомлений в системных настройках телефона.',
    cancel: 'Отмена',
    error: 'Ошибка',
    settingsError: 'Не удалось открыть настройки телефона.',
    notificationError: 'Не удалось изменить настройки уведомлений.',
  },
  kk: {
    settings: 'Баптаулар',
    appSettings: 'Қолданба баптаулары',
    language: 'Тіл',
    languageValue: 'Қазақша',
    notifications: 'Хабарландырулар',
    theme: 'Безендіру тақырыбы',
    light: 'Ашық',
    dark: 'Қараңғы',
    supportPrivacy: 'Қолдау және құпиялылық',
    privacy: 'Құпиялылық саясаты',
    about: 'QalaFix туралы',
    support: 'Көмек және қолдау',
    account: 'Аккаунтты басқару',
    deleteAccount: 'Аккаунтты жою',
    version: 'QalaFix, 1.0.0 нұсқасы',
    notificationsDisabled: 'Хабарландырулар өшірілген',
    permissionMessage: 'Телефон баптауларында хабарландыруларға рұқсат беріңіз.',
    cancel: 'Бас тарту',
    error: 'Қате',
    settingsError: 'Телефон баптауларын ашу мүмкін болмады.',
    notificationError: 'Хабарландыру баптауларын өзгерту мүмкін болмады.',
  },
  en: {
    settings: 'Settings',
    appSettings: 'App settings',
    language: 'Language',
    languageValue: 'English',
    notifications: 'Notifications',
    theme: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    supportPrivacy: 'Support and privacy',
    privacy: 'Privacy policy',
    about: 'About QalaFix',
    support: 'Help and support',
    account: 'Account management',
    deleteAccount: 'Delete account',
    version: 'QalaFix, version 1.0.0',
    notificationsDisabled: 'Notifications disabled',
    permissionMessage: 'Allow notifications in your phone settings.',
    cancel: 'Cancel',
    error: 'Error',
    settingsError: 'Unable to open phone settings.',
    notificationError: 'Unable to change notification settings.',
  },
};

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { alert } = useQalaAlert();

  const {
    colors,
    language,
    isDark,
    toggleTheme,
    toggleLanguage,
  } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [notificationsEnabled, setNotificationsEnabled] =
    useState(false);

  const [isUpdating, setIsUpdating] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(true);

  const loadNotificationSettings = useCallback(async () => {
    try {
      const enabled =
        await getSystemNotificationsEnabled();

      const permission =
        await hasNotificationPermission();

      setNotificationsEnabled(
        enabled && permission
      );
    } catch (error) {
      console.error(
        'Ошибка загрузки настроек:',
        error
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotificationSettings();

      const subscription =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              loadNotificationSettings();
            }
          }
        );

      return () => {
        subscription.remove();
      };
    }, [loadNotificationSettings])
  );

  const handleNotificationsToggle = async () => {
    if (isUpdating || isLoading) {
      return;
    }

    setIsUpdating(true);

    try {
      if (notificationsEnabled) {
        await setSystemNotificationsEnabled(false);

        setNotificationsEnabled(false);

        return;
      }

      const granted =
        await requestNotificationPermission();

      if (!granted) {
        setNotificationsEnabled(false);

        alert(
          t.notificationsDisabled,
          t.permissionMessage,
          [
            {
              text: t.cancel,
              style: 'cancel',
            },
            {
              text: t.settings,
              onPress: () => {
                Linking.openSettings().catch(() => {
                  alert(
                    t.error,
                    t.settingsError,
                    undefined,
                    {
                      type: 'error',
                    }
                  );
                });
              },
            },
          ],
          {
            type: 'warning',
            cancelable: true,
          }
        );

        return;
      }

      await setSystemNotificationsEnabled(true);

      setNotificationsEnabled(true);
    } catch (error) {
      console.error(
        'Ошибка изменения настроек:',
        error
      );

      alert(
        t.error,
        t.notificationError,
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 12 },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.textDark}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {t.settings}
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom:
              insets.bottom + spacing.xxl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.groupTitle}>
          {t.appSettings}
        </Text>

        <Card style={{ paddingVertical: 4 }}>
          <TouchableOpacity
            style={styles.row}
            onPress={toggleLanguage}
            activeOpacity={0.7}
          >
            <Ionicons
              name="language-outline"
              size={20}
              color={colors.textGray}
            />

            <Text style={styles.rowText}>
              {t.language}
            </Text>

            <Text style={styles.rowValue}>
              {t.languageValue}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textLight}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={handleNotificationsToggle}
            disabled={isUpdating || isLoading}
            activeOpacity={0.7}
            accessibilityRole="switch"
            accessibilityState={{
              checked: notificationsEnabled,
              disabled: isUpdating || isLoading,
            }}
          >
            <Ionicons
              name="notifications-outline"
              size={20}
              color={colors.textGray}
            />

            <Text style={styles.rowText}>
              {t.notifications}
            </Text>

            <View
              style={
                notificationsEnabled
                  ? styles.switchOn
                  : styles.switchOff
              }
            >
              <View style={styles.switchDot} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.row,
              { borderBottomWidth: 0 },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.7}
          >
            <Ionicons
              name={
                isDark
                  ? 'moon-outline'
                  : 'sunny-outline'
              }
              size={20}
              color={colors.textGray}
            />

            <Text style={styles.rowText}>
              {t.theme}
            </Text>

            <Text style={styles.rowValue}>
              {isDark ? t.dark : t.light}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textLight}
            />
          </TouchableOpacity>
        </Card>

        <Text style={styles.groupTitle}>
          {t.supportPrivacy}
        </Text>

        <Card style={{ paddingVertical: 4 }}>
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              router.push('/screens/PrivacyPolicyScreen')
            }
            activeOpacity={0.7}
          >
            <Ionicons
              name="shield-outline"
              size={20}
              color={colors.textGray}
            />

            <Text style={styles.rowText}>
              {t.privacy}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textLight}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              router.push('/screens/AboutScreen')
            }
            activeOpacity={0.7}
          >
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.textGray}
            />

            <Text style={styles.rowText}>
              {t.about}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textLight}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.row,
              { borderBottomWidth: 0 },
            ]}
            onPress={() =>
              router.push('/screens/SupportScreen')
            }
            activeOpacity={0.7}
          >
            <Ionicons
              name="help-circle-outline"
              size={20}
              color={colors.textGray}
            />

            <Text style={styles.rowText}>
              {t.support}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textLight}
            />
          </TouchableOpacity>
        </Card>

        <Text style={styles.groupTitle}>
          {t.account}
        </Text>

        <Card style={{ paddingVertical: 4 }}>
          <TouchableOpacity
            style={[
              styles.row,
              { borderBottomWidth: 0 },
            ]}
            onPress={() =>
              router.push('/screens/DeleteAccountScreen')
            }
            activeOpacity={0.7}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={colors.error}
            />

            <Text
              style={[
                styles.rowText,
                { color: colors.error },
              ]}
            >
              {t.deleteAccount}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.error}
            />
          </TouchableOpacity>
        </Card>

        <Text style={styles.version}>
          {t.version}
        </Text>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
    },

    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.white,
    },

    headerSpacer: {
      width: 40,
      height: 40,
    },

    headerTitle: {
      fontSize: fontSize.lg,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    scroll: {
      padding: spacing.md,
      paddingBottom: spacing.xxl,
    },

    groupTitle: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      fontWeight: '600',
      textTransform: 'uppercase',
      marginTop: spacing.md,
      marginBottom: spacing.sm,
      letterSpacing: 0.5,
    },

    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 12,
    },

    rowText: {
      flex: 1,
      fontSize: fontSize.sm,
      color: colors.textDark,
    },

    rowValue: {
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    switchOn: {
      width: 44,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.primary,
      padding: 3,
      alignItems: 'flex-end',
    },

    switchOff: {
      width: 44,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.border,
      padding: 3,
      alignItems: 'flex-start',
    },

    switchDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: '#FFFFFF',
    },

    version: {
      fontSize: fontSize.xs,
      color: colors.textLight,
      textAlign: 'center',
      marginTop: spacing.xl,
    },
  });

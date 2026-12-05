import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const SETTINGS_KEY = '@qalafix_system_notifications';
const CHANNEL_ID = 'qalafix-reports-v2';

let channelReady = false;
let channelAttempted = false;
let handlerReady = false;

let configurationPromise: Promise<void> | null = null;

const activeNotifications = new Set<string>();
const deliveredNotifications = new Set<string>();

export async function getSystemNotificationsEnabled(): Promise<boolean> {
  const value = await AsyncStorage.getItem(SETTINGS_KEY);

  return value !== 'false';
}

export async function setSystemNotificationsEnabled(
  enabled: boolean
): Promise<void> {
  await AsyncStorage.setItem(
    SETTINGS_KEY,
    String(enabled)
  );
}

async function configureNotificationChannel(): Promise<void> {
  if (!handlerReady) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    handlerReady = true;
  }

  if (
    Platform.OS === 'android' &&
    !channelReady &&
    !channelAttempted
  ) {
    channelAttempted = true;

    try {
      const existingChannel =
        await Notifications.getNotificationChannelAsync(
          CHANNEL_ID
        );

      if (existingChannel) {
        channelReady = true;
        return;
      }

      await Notifications.setNotificationChannelAsync(
        CHANNEL_ID,
        {
          name: 'QalaFix',
          importance:
            Notifications.AndroidImportance.HIGH,
        }
      );

      channelReady = true;
    } catch (error) {
      channelReady = false;

      console.warn(
        'Канал QalaFix недоступен. Используется стандартный канал:',
        error
      );
    }
  }
}

export async function configureNotifications(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  if (configurationPromise) {
    return configurationPromise;
  }

  const promise =
    configureNotificationChannel();

  configurationPromise = promise;

  try {
    await promise;
  } finally {
    if (configurationPromise === promise) {
      configurationPromise = null;
    }
  }
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  const permissions =
    await Notifications.getPermissionsAsync();

  return (
    permissions.granted ||
    permissions.ios?.status ===
      Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    await configureNotifications();

    if (await hasNotificationPermission()) {
      return true;
    }

    const permissions =
      await Notifications.getPermissionsAsync();

    if (!permissions.canAskAgain) {
      return false;
    }

    await Notifications.requestPermissionsAsync();

    return hasNotificationPermission();
  } catch (error) {
    console.warn(
      'Ошибка запроса разрешения уведомлений:',
      error
    );

    return false;
  }
}

export async function initializeNotifications(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await configureNotifications();

    const enabled =
      await getSystemNotificationsEnabled();

    if (!enabled) {
      return;
    }

    const permissions =
      await Notifications.getPermissionsAsync();

    if (
      permissions.status === 'undetermined' &&
      permissions.canAskAgain
    ) {
      await requestNotificationPermission();
    }
  } catch (error) {
    console.warn(
      'Ошибка инициализации уведомлений:',
      error
    );
  }
}

export async function sendSystemNotification(
  body: string,
  reportId?: string,
  notificationId?: string
): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  const message = body.trim();

  if (!message) {
    return;
  }

  if (
    notificationId &&
    (
      activeNotifications.has(notificationId) ||
      deliveredNotifications.has(notificationId)
    )
  ) {
    return;
  }

  if (notificationId) {
    activeNotifications.add(notificationId);
  }

  try {
    const enabled =
      await getSystemNotificationsEnabled();

    if (!enabled) {
      return;
    }

    await configureNotifications();

    if (!(await hasNotificationPermission())) {
      return;
    }

    const content: Notifications.NotificationContentInput = {
      title: 'QalaFix',
      body: message,
      sound: 'default',
      priority:
        Notifications.AndroidNotificationPriority.HIGH,
      data: {
        reportId: reportId ?? '',
        notificationId: notificationId ?? '',
      },
    };

    if (
      Platform.OS === 'android' &&
      channelReady
    ) {
      try {
        await Notifications.scheduleNotificationAsync({
          identifier: notificationId,
          content,
          trigger: {
            channelId: CHANNEL_ID,
          },
        });
      } catch (error) {
        console.warn(
          'Ошибка отправки через канал QalaFix:',
          error
        );

        await Notifications.scheduleNotificationAsync({
          identifier: notificationId,
          content,
          trigger: null,
        });
      }
    } else {
      await Notifications.scheduleNotificationAsync({
        identifier: notificationId,
        content,
        trigger: null,
      });
    }

    if (notificationId) {
      deliveredNotifications.add(notificationId);

      if (deliveredNotifications.size > 1000) {
        const oldest =
          deliveredNotifications.values().next().value;

        if (oldest !== undefined) {
          deliveredNotifications.delete(oldest);
        }
      }
    }
  } catch (error) {
    console.error(
      'Ошибка отправки системного уведомления:',
      error
    );
  } finally {
    if (notificationId) {
      activeNotifications.delete(notificationId);
    }
  }
}
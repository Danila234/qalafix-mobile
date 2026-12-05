import { useAuth } from '@/context/AuthContext';
import {
  getUnreadNotificationsCount,
  showRealtimeNotification,
} from '@/services/notificationStorage';
import { initializeNotifications } from '@/services/pushNotifications';
import { supabase } from '@/services/supabase';
import { useSettings } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const REFRESH_INTERVAL = 60000;
const REALTIME_DEBOUNCE = 500;

const translations = {
  ru: {
    map: 'Карта',
    reports: 'Мои',
    notifications: 'Уведомления',
    profile: 'Профиль',
  },
  kk: {
    map: 'Карта',
    reports: 'Менің',
    notifications: 'Хабарламалар',
    profile: 'Профиль',
  },
  en: {
    map: 'Map',
    reports: 'My reports',
    notifications: 'Notifications',
    profile: 'Profile',
  },
};

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const { user } = useAuth();
  const userId = user?.id;

  const { colors, language } = useSettings();

  const t = translations[language];

  const [unreadCount, setUnreadCount] = useState(0);

  const [loadedUserId, setLoadedUserId] =
    useState<string | undefined>();

  const refreshRef = useRef<(() => void) | null>(null);

  const userIdRef = useRef(userId);

  const languageRef = useRef(language);

  const notificationsEnabled =
    user?.appNotifications !== false;

  const notificationsEnabledRef =
    useRef(notificationsEnabled);

  userIdRef.current = userId;

  languageRef.current = language;

  notificationsEnabledRef.current =
    notificationsEnabled;

  useEffect(() => {
    if (!userId || !notificationsEnabled) {
      return;
    }

    void initializeNotifications();
  }, [userId, notificationsEnabled]);

  useEffect(() => {
    let active = true;
    let loading = false;
    let pending = false;

    let debounceTimer:
      | ReturnType<typeof setTimeout>
      | undefined;

    setUnreadCount(0);
    setLoadedUserId(undefined);

    if (!userId) {
      refreshRef.current = null;

      return () => {
        active = false;
      };
    }

    const isActive = () =>
      active && userIdRef.current === userId;

    const canShowNotification = () =>
      isActive() &&
      notificationsEnabledRef.current;

    const updateUnreadCount = async () => {
      if (!isActive()) {
        return;
      }

      if (loading) {
        pending = true;
        return;
      }

      loading = true;
      pending = false;

      try {
        const count =
          await getUnreadNotificationsCount();

        if (isActive()) {
          setUnreadCount(count);
          setLoadedUserId(userId);
        }
      } catch (error) {
        if (isActive()) {
          console.error(
            'Ошибка загрузки счётчика уведомлений:',
            error
          );
        }
      } finally {
        loading = false;

        if (isActive() && pending) {
          pending = false;

          void updateUnreadCount();
        }
      }
    };

    const scheduleRefresh = () => {
      if (!isActive()) {
        return;
      }

      if (debounceTimer !== undefined) {
        clearTimeout(debounceTimer);
      }

      debounceTimer = setTimeout(() => {
        debounceTimer = undefined;

        void updateUnreadCount();
      }, REALTIME_DEBOUNCE);
    };

    refreshRef.current = scheduleRefresh;

    void updateUnreadCount();

    const channel = supabase
      .channel(
        `qalafix-unread-notifications-${userId}-${Date.now()}`
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (!isActive()) {
            return;
          }

          scheduleRefresh();

          if (!canShowNotification()) {
            return;
          }

          void showRealtimeNotification(
            payload.new,
            userId,
            languageRef.current,
            notificationsEnabledRef.current,
            canShowNotification
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        scheduleRefresh
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'notifications',
        },
        scheduleRefresh
      )
      .subscribe((status) => {
        if (!isActive()) {
          return;
        }

        if (status === 'SUBSCRIBED') {
          scheduleRefresh();
        }

        if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT'
        ) {
          console.warn(
            'Ошибка Realtime уведомлений:',
            status
          );
        }
      });

    const interval = setInterval(() => {
      if (
        AppState.currentState === 'active'
      ) {
        void updateUnreadCount();
      }
    }, REFRESH_INTERVAL);

    const subscription =
      AppState.addEventListener(
        'change',
        (state) => {
          if (!isActive()) {
            return;
          }

          if (state === 'active') {
            scheduleRefresh();

            if (notificationsEnabledRef.current) {
              void initializeNotifications();
            }
          }
        }
      );

    return () => {
      active = false;

      refreshRef.current = null;

      if (debounceTimer !== undefined) {
        clearTimeout(debounceTimer);
      }

      clearInterval(interval);

      subscription.remove();

      void supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    refreshRef.current?.();
  }, [pathname]);

  const visibleUnreadCount =
    userId && loadedUserId === userId
      ? unreadCount
      : 0;

  const getIconColor = (
    focused: boolean
  ): string => {
    return String(
      focused
        ? colors.primary
        : colors.textGray
    );
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textGray,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
          borderTopColor: colors.border,
          backgroundColor: colors.white,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.map,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="map-outline"
              size={size}
              color={getIconColor(focused)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="my-reports"
        options={{
          title: t.reports,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="document-text-outline"
              size={size}
              color={getIconColor(focused)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="notifications"
        options={{
          title: t.notifications,
          tabBarBadge:
            visibleUnreadCount > 0
              ? visibleUnreadCount > 99
                ? '99+'
                : visibleUnreadCount
              : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#C62828',
            color: '#FFFFFF',
            fontSize: 10,
            fontWeight: '700',
            minWidth: 18,
            height: 18,
            lineHeight: 18,
            borderRadius: 9,
          },
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="notifications-outline"
              size={size}
              color={getIconColor(focused)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: t.profile,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="person-outline"
              size={size}
              color={getIconColor(focused)}
            />
          ),
        }}
      />
    </Tabs>
  );
}
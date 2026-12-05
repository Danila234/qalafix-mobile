import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import {
  clearNotifications,
  deleteNotification,
  getLocalizedNotificationTitle,
  isComplaintNotification,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  syncNotifications,
  type SavedNotification,
} from '@/services/notificationStorage';
import { supabase } from '@/services/supabase';
import {
  borderRadius,
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const REFRESH_INTERVAL = 60000;
const REALTIME_DEBOUNCE = 500;

const translations = {
  ru: {
    title: 'Уведомления',
    loading: 'Загрузка...',
    loadingNotifications: 'Загрузка уведомлений...',
    noEvents: 'Новых событий пока нет',
    unreadCount: 'Непрочитанных',
    allRead: 'Все уведомления прочитаны',
    all: 'Все',
    unread: 'Непрочитанные',
    success: 'Успешно',
    info: 'Информация',
    warning: 'Обновление',
    attention: 'Внимание',
    supported: 'Поддержка',
    commented: 'Новый комментарий',
    supportReply: 'Ответ поддержки',
    complaintInReview: 'Жалоба на рассмотрении',
    complaintAccepted: 'Жалоба принята',
    complaintRejected: 'Жалоба отклонена',
    openComplaints: 'Открыть мои жалобы',
    error: 'Ошибка',
    unknownDate: 'Дата неизвестна',
    today: 'Сегодня',
    yesterday: 'Вчера',
    loadError: 'Не удалось загрузить уведомления.',
    refreshError: 'Не удалось обновить уведомления.',
    readError: 'Не удалось отметить уведомления прочитанными.',
    deleteTitle: 'Удалить уведомление?',
    deleteMessage: 'Это уведомление будет удалено из истории.',
    deleteError: 'Не удалось удалить уведомление.',
    clearTitle: 'Очистить уведомления?',
    clearMessage: 'Вся история уведомлений будет удалена. Сами обращения останутся без изменений.',
    clearError: 'Не удалось очистить уведомления.',
    cancel: 'Отмена',
    delete: 'Удалить',
    clear: 'Очистить',
    retry: 'Повторить',
    readAllLabel: 'Прочитать все уведомления',
    clearLabel: 'Очистить уведомления',
    deleteLabel: 'Удалить уведомление',
    readHint: 'Уведомление прочитано',
    unreadHint: 'Отметить как прочитанное',
    openReport: 'Открыть обращение',
    openSupport: 'Открыть поддержку',
    unavailable: 'Обращение недоступно',
    unavailableText: 'Возможно, обращение было удалено или больше недоступно.',
    openError: 'Не удалось открыть обращение. Попробуйте снова.',
    emptyUnreadTitle: 'Всё прочитано!',
    emptyTitle: 'Пока уведомлений нет',
    emptyUnreadText: 'У вас нет непрочитанных уведомлений.',
    emptyText: 'Здесь будут появляться уведомления о ваших обращениях, комментариях, поддержке и изменениях статусов.',
    showAll: 'Все уведомления',
    footer: 'Больше уведомлений нет',
  },

  kk: {
    title: 'Хабарламалар',
    loading: 'Жүктелуде...',
    loadingNotifications: 'Хабарламалар жүктелуде...',
    noEvents: 'Әзірге жаңа оқиғалар жоқ',
    unreadCount: 'Оқылмағандар',
    allRead: 'Барлық хабарламалар оқылды',
    all: 'Барлығы',
    unread: 'Оқылмағандар',
    success: 'Сәтті',
    info: 'Ақпарат',
    warning: 'Жаңарту',
    attention: 'Назар аударыңыз',
    supported: 'Қолдау',
    commented: 'Жаңа пікір',
    supportReply: 'Қолдау қызметінің жауабы',
    complaintInReview: 'Шағым қаралуда',
    complaintAccepted: 'Шағым қабылданды',
    complaintRejected: 'Шағым қабылданбады',
    openComplaints: 'Менің шағымдарымды ашу',
    error: 'Қате',
    unknownDate: 'Күні белгісіз',
    today: 'Бүгін',
    yesterday: 'Кеше',
    loadError: 'Хабарламаларды жүктеу мүмкін болмады.',
    refreshError: 'Хабарламаларды жаңарту мүмкін болмады.',
    readError: 'Хабарламаларды оқылған деп белгілеу мүмкін болмады.',
    deleteTitle: 'Хабарламаны жою керек пе?',
    deleteMessage: 'Бұл хабарлама тарихтан жойылады.',
    deleteError: 'Хабарламаны жою мүмкін болмады.',
    clearTitle: 'Хабарламаларды тазалау керек пе?',
    clearMessage: 'Хабарламалардың бүкіл тарихы жойылады. Өтініштер өзгеріссіз қалады.',
    clearError: 'Хабарламаларды тазалау мүмкін болмады.',
    cancel: 'Бас тарту',
    delete: 'Жою',
    clear: 'Тазалау',
    retry: 'Қайталау',
    readAllLabel: 'Барлық хабарламаларды оқу',
    clearLabel: 'Хабарламаларды тазалау',
    deleteLabel: 'Хабарламаны жою',
    readHint: 'Хабарлама оқылды',
    unreadHint: 'Оқылған деп белгілеу',
    openReport: 'Өтінішті ашу',
    openSupport: 'Қолдау қызметін ашу',
    unavailable: 'Өтініш қолжетімсіз',
    unavailableText: 'Өтініш жойылған немесе қолжетімсіз болуы мүмкін.',
    openError: 'Өтінішті ашу мүмкін болмады. Қайталап көріңіз.',
    emptyUnreadTitle: 'Барлығы оқылды!',
    emptyTitle: 'Әзірге хабарламалар жоқ',
    emptyUnreadText: 'Сізде оқылмаған хабарламалар жоқ.',
    emptyText: 'Мұнда өтініштеріңіз, пікірлер, қолдау және мәртебе өзгерістері туралы хабарламалар пайда болады.',
    showAll: 'Барлық хабарламалар',
    footer: 'Басқа хабарламалар жоқ',
  },

  en: {
    title: 'Notifications',
    loading: 'Loading...',
    loadingNotifications: 'Loading notifications...',
    noEvents: 'No new events yet',
    unreadCount: 'Unread',
    allRead: 'All notifications have been read',
    all: 'All',
    unread: 'Unread',
    success: 'Success',
    info: 'Information',
    warning: 'Update',
    attention: 'Attention',
    supported: 'Support',
    commented: 'New comment',
    supportReply: 'Support reply',
    complaintInReview: 'Complaint under review',
    complaintAccepted: 'Complaint accepted',
    complaintRejected: 'Complaint rejected',
    openComplaints: 'Open my complaints',
    error: 'Error',
    unknownDate: 'Unknown date',
    today: 'Today',
    yesterday: 'Yesterday',
    loadError: 'Unable to load notifications.',
    refreshError: 'Unable to refresh notifications.',
    readError: 'Unable to mark notifications as read.',
    deleteTitle: 'Delete notification?',
    deleteMessage: 'This notification will be removed from your history.',
    deleteError: 'Unable to delete the notification.',
    clearTitle: 'Clear notifications?',
    clearMessage: 'Your entire notification history will be deleted. Your reports will remain unchanged.',
    clearError: 'Unable to clear notifications.',
    cancel: 'Cancel',
    delete: 'Delete',
    clear: 'Clear',
    retry: 'Retry',
    readAllLabel: 'Mark all notifications as read',
    clearLabel: 'Clear notifications',
    deleteLabel: 'Delete notification',
    readHint: 'Notification has been read',
    unreadHint: 'Mark as read',
    openReport: 'Open report',
    openSupport: 'Open support',
    unavailable: 'Report unavailable',
    unavailableText: 'The report may have been deleted or is no longer available.',
    openError: 'Unable to open the report. Please try again.',
    emptyUnreadTitle: 'All caught up!',
    emptyTitle: 'No notifications yet',
    emptyUnreadText: 'You have no unread notifications.',
    emptyText: 'Notifications about your reports, comments, support and status changes will appear here.',
    showAll: 'All notifications',
    footer: 'No more notifications',
  },
};

type Language = keyof typeof translations;
type NotificationFilter = 'all' | 'unread';

const locales: Record<Language, string> = {
  ru: 'ru-RU',
  kk: 'kk-KZ',
  en: 'en-GB',
};

const createTypeConfig = (
  colors: ThemeColors,
  language: Language
) => {
  const t = translations[language];

  return {
    success: {
      icon: 'checkmark-circle' as const,
      color: colors.success,
      label: t.success,
    },
    info: {
      icon: 'information-circle' as const,
      color: colors.primary,
      label: t.info,
    },
    warning: {
      icon: 'time' as const,
      color: colors.warning,
      label: t.warning,
    },
    error: {
      icon: 'alert-circle' as const,
      color: colors.error,
      label: t.attention,
    },
    supported: {
      icon: 'thumbs-up' as const,
      color: colors.primary,
      label: t.supported,
    },
    commented: {
      icon: 'chatbubble-ellipses' as const,
      color: colors.primary,
      label: t.commented,
    },
    supportReply: {
      icon: 'headset-outline' as const,
      color: colors.primary,
      label: t.supportReply,
    },
    complaintInReview: {
      icon: 'flag-outline' as const,
      color: colors.primary,
      label: t.complaintInReview,
    },
    complaintAccepted: {
      icon: 'checkmark-circle' as const,
      color: colors.success,
      label: t.complaintAccepted,
    },
    complaintRejected: {
      icon: 'close-circle' as const,
      color: colors.error,
      label: t.complaintRejected,
    },
  };
};

const formatDate = (
  value: string,
  language: Language
) => {
  const t = translations[language];
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return t.unknownDate;
  }

  const now = new Date();
  const yesterday = new Date(now);

  yesterday.setDate(yesterday.getDate() - 1);

  const time = date.toLocaleTimeString(
    locales[language],
    {
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  if (date.toDateString() === now.toDateString()) {
    return `${t.today}, ${time}`;
  }

  if (
    date.toDateString() ===
    yesterday.toDateString()
  ) {
    return `${t.yesterday}, ${time}`;
  }

  return (
    date.toLocaleDateString(
      locales[language],
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }
    ) + `, ${time}`
  );
};

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { user } = useAuth();
  const userId = user?.id;

  const { colors, language, isDark } = useSettings();
  const { alert } = useQalaAlert();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const typeConfig = useMemo(
    () => createTypeConfig(colors, language),
    [colors, language]
  );

  const [notifications, setNotifications] =
    useState<SavedNotification[]>([]);

  const [filter, setFilter] =
    useState<NotificationFilter>('all');

  const [isLoading, setIsLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [isUpdating, setIsUpdating] =
    useState(false);

  const [loadError, setLoadError] =
    useState(false);

  const [loadedUserId, setLoadedUserId] =
    useState<string | undefined>();

  const focusedRef = useRef(false);
  const updatingRef = useRef(false);
  const loadingRef = useRef(false);
  const refreshingRef = useRef(false);
  const focusVersionRef = useRef(0);
  const mutationVersionRef = useRef(0);
  const userIdRef = useRef(userId);

  userIdRef.current = userId;

  const refreshRef = useRef<
    (() => void) | null
  >(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const focusVersion =
        ++focusVersionRef.current;

      focusedRef.current = true;

      let running = false;
      let pending = false;

      let debounceTimer:
        | ReturnType<typeof setTimeout>
        | undefined;

      setNotifications([]);
      setLoadedUserId(undefined);
      setIsLoading(true);
      setRefreshing(false);
      setLoadError(false);

      loadingRef.current = true;
      refreshingRef.current = false;

      const isActive = () =>
        active &&
        userIdRef.current === userId &&
        focusVersionRef.current === focusVersion;

      const loadNotifications = async () => {
        if (!isActive()) {
          return;
        }

        if (!userId) {
          setNotifications([]);
          setIsLoading(false);
          setRefreshing(false);

          loadingRef.current = false;
          refreshingRef.current = false;

          return;
        }

        if (running || updatingRef.current) {
          pending = true;
          return;
        }

        running = true;
        pending = false;

        const mutationVersion =
          mutationVersionRef.current;

        try {
          const saved =
            await syncNotifications();

          if (
            isActive() &&
            !updatingRef.current &&
            mutationVersion ===
              mutationVersionRef.current
          ) {
            setNotifications(saved);
            setLoadedUserId(userId);
            setLoadError(false);
          }
        } catch (error) {
          if (
            isActive() &&
            mutationVersion ===
              mutationVersionRef.current
          ) {
            console.error(
              'Ошибка загрузки уведомлений:',
              error
            );

            setLoadError(true);
          }
        } finally {
          running = false;

          if (isActive()) {
            loadingRef.current = false;
            refreshingRef.current = false;

            setIsLoading(false);
            setRefreshing(false);

            if (
              pending &&
              !updatingRef.current
            ) {
              pending = false;

              void loadNotifications();
            }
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

          void loadNotifications();
        }, REALTIME_DEBOUNCE);
      };

      refreshRef.current = () => {
        void loadNotifications();
      };

      void loadNotifications();

      const channel = userId
        ? supabase
            .channel(
              `qalafix-notifications-${Date.now()}-${focusVersion}`
            )
            .on(
              'postgres_changes',
              {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications',
                filter: `user_id=eq.${userId}`,
              },
              scheduleRefresh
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
            })
        : null;

      const refreshInterval =
        setInterval(() => {
          if (
            AppState.currentState === 'active'
          ) {
            void loadNotifications();
          }
        }, REFRESH_INTERVAL);

      const appStateSubscription =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              void loadNotifications();
            }
          }
        );

      return () => {
        active = false;
        focusedRef.current = false;
        refreshRef.current = null;

        if (debounceTimer !== undefined) {
          clearTimeout(debounceTimer);
        }

        clearInterval(refreshInterval);
        appStateSubscription.remove();

        if (channel) {
          void supabase.removeChannel(channel);
        }
      };
    }, [userId])
  );

  const visibleNotifications =
    loadedUserId === userId && userId
      ? notifications
      : [];

  const unreadCount =
    visibleNotifications.filter(
      (notification) => !notification.read
    ).length;

  const filteredNotifications =
    filter === 'unread'
      ? visibleNotifications.filter(
          (notification) => !notification.read
        )
      : visibleNotifications;

  const busy =
    isLoading || refreshing || isUpdating;

  const isBusy = () =>
    loadingRef.current ||
    refreshingRef.current ||
    updatingRef.current;

  const handleRefresh = () => {
    if (
      isBusy() ||
      !refreshRef.current
    ) {
      return;
    }

    refreshingRef.current = true;
    setRefreshing(true);

    refreshRef.current();
  };

  const handleRetry = () => {
    if (
      isBusy() ||
      !refreshRef.current
    ) {
      return;
    }

    setLoadError(false);

    if (visibleNotifications.length === 0) {
      loadingRef.current = true;
      setIsLoading(true);
    } else {
      refreshingRef.current = true;
      setRefreshing(true);
    }

    refreshRef.current();
  };

  const runMutation = async (
    operation: () => Promise<SavedNotification[]>,
    errorMessage: string,
    expectedUserId = userId,
    expectedFocusVersion = focusVersionRef.current
  ): Promise<boolean> => {
    if (
      !expectedUserId ||
      !focusedRef.current ||
      userIdRef.current !== expectedUserId ||
      focusVersionRef.current !== expectedFocusVersion ||
      isBusy()
    ) {
      return false;
    }

    updatingRef.current = true;
    mutationVersionRef.current += 1;

    setIsUpdating(true);

    const isCurrent = () =>
      focusedRef.current &&
      userIdRef.current === expectedUserId &&
      focusVersionRef.current === expectedFocusVersion;

    try {
      const updated =
        await operation();

      if (!isCurrent()) {
        return false;
      }

      setNotifications(updated);
      setLoadedUserId(expectedUserId);
      setLoadError(false);

      return true;
    } catch (error) {
      console.error(
        'Ошибка изменения уведомлений:',
        error
      );

      if (isCurrent()) {
        alert(
          t.error,
          errorMessage,
          undefined,
          {
            type: 'error',
          }
        );
      }

      return false;
    } finally {
      updatingRef.current = false;
      setIsUpdating(false);

      if (focusedRef.current) {
        refreshRef.current?.();
      }
    }
  };

  const handleNotificationPress = async (
    notification: SavedNotification
  ) => {
    if (
      !userId ||
      isBusy() ||
      !focusedRef.current
    ) {
      return;
    }

    const accountId = userId;
    const focusVersion = focusVersionRef.current;

    const isCurrent = () =>
      focusedRef.current &&
      userIdRef.current === accountId &&
      focusVersionRef.current === focusVersion;

    const currentNotification =
      visibleNotifications.find(
        (item) => item.id === notification.id
      );

    if (!currentNotification) {
      return;
    }

    if (!currentNotification.read) {
      const success = await runMutation(
        () =>
          markNotificationAsRead(
            currentNotification.id
          ),
        t.readError,
        accountId,
        focusVersion
      );

      if (success && isCurrent()) {
        setFilter('all');
      }

      return;
    }

    if (!isCurrent()) {
      return;
    }

    if (isComplaintNotification(currentNotification.event)) {
      router.push('/screens/MyComplaintsScreen' as any);
      return;
    }

    if (
      currentNotification.event === 'support_reply'
    ) {
      router.push({
        pathname: '/screens/SupportScreen',
        params: {
          tab: 'history',
        },
      });

      return;
    }

    if (
      currentNotification.event === 'deleted' ||
      currentNotification.event === 'admin_deleted' ||
      !currentNotification.reportId
    ) {
      alert(
        t.unavailable,
        t.unavailableText,
        undefined,
        {
          type: 'info',
        }
      );

      return;
    }

    const reportId =
      currentNotification.reportId;

    updatingRef.current = true;
    mutationVersionRef.current += 1;
    setIsUpdating(true);

    try {
      const { data, error } = await supabase
        .from('reports')
        .select('id')
        .eq('id', reportId)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!isCurrent()) {
        return;
      }

      if (!data) {
        alert(
          t.unavailable,
          t.unavailableText,
          undefined,
          {
            type: 'info',
          }
        );

        return;
      }

      router.push({
        pathname: '/screens/ReportDetailScreen',
        params: {
          id: reportId,
        },
      });
    } catch (error) {
      console.error(
        'Ошибка открытия обращения:',
        error
      );

      if (isCurrent()) {
        alert(
          t.error,
          t.openError,
          undefined,
          {
            type: 'error',
          }
        );
      }
    } finally {
      updatingRef.current = false;
      setIsUpdating(false);

      if (focusedRef.current) {
        refreshRef.current?.();
      }
    }
  };

  const handleReadAll = async () => {
    if (
      unreadCount === 0 ||
      isBusy()
    ) {
      return;
    }

    await runMutation(
      markAllNotificationsAsRead,
      t.readError
    );
  };

  const handleDelete = (
    notification: SavedNotification
  ) => {
    if (
      !userId ||
      isBusy()
    ) {
      return;
    }

    const accountId = userId;
    const focusVersion = focusVersionRef.current;

    alert(
      t.deleteTitle,
      t.deleteMessage,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.delete,
          style: 'destructive',
          onPress: async () => {
            await runMutation(
              () =>
                deleteNotification(notification.id),
              t.deleteError,
              accountId,
              focusVersion
            );
          },
        },
      ],
      {
        type: 'delete',
        cancelable: true,
      }
    );
  };

  const handleClearAll = () => {
    if (
      !userId ||
      visibleNotifications.length === 0 ||
      isBusy()
    ) {
      return;
    }

    const accountId = userId;
    const focusVersion = focusVersionRef.current;

    alert(
      t.clearTitle,
      t.clearMessage,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.clear,
          style: 'destructive',
          onPress: async () => {
            await runMutation(
              clearNotifications,
              t.clearError,
              accountId,
              focusVersion
            );
          },
        },
      ],
      {
        type: 'delete',
        cancelable: true,
      }
    );
  };

  const renderErrorBanner = () => {
    if (!loadError) {
      return undefined;
    }

    return (
      <TouchableOpacity
        style={styles.errorBanner}
        onPress={handleRetry}
        disabled={busy}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={t.retry}
      >
        <Ionicons
          name="cloud-offline-outline"
          size={21}
          color={colors.error}
        />

        <Text style={styles.errorBannerText}>
          {t.loadError}
        </Text>

        <Ionicons
          name="refresh-outline"
          size={20}
          color={colors.error}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.title}>
            {t.title}
          </Text>

          <Text style={styles.subtitle}>
            {isLoading
              ? t.loading
              : loadError &&
                  visibleNotifications.length === 0
                ? t.loadError
                : visibleNotifications.length === 0
                  ? t.noEvents
                  : unreadCount > 0
                    ? `${t.unreadCount}: ${unreadCount}`
                    : t.allRead}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.headerIcon,
              unreadCount === 0 &&
                styles.headerIconDisabled,
            ]}
            activeOpacity={0.7}
            onPress={handleReadAll}
            disabled={unreadCount === 0 || busy}
            accessibilityLabel={t.readAllLabel}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={22}
              color={
                unreadCount > 0
                  ? colors.primary
                  : colors.textLight
              }
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.headerIcon,
              visibleNotifications.length === 0 &&
                styles.headerIconDisabled,
            ]}
            activeOpacity={0.7}
            onPress={handleClearAll}
            disabled={
              visibleNotifications.length === 0 ||
              busy
            }
            accessibilityLabel={t.clearLabel}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={
                visibleNotifications.length > 0
                  ? colors.textDark
                  : colors.textLight
              }
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.filters}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'all' &&
              styles.filterButtonActive,
          ]}
          activeOpacity={0.8}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'all' &&
                styles.filterTextActive,
            ]}
          >
            {t.all}
          </Text>

          <View
            style={[
              styles.filterCounter,
              filter === 'all' &&
                styles.filterCounterActive,
            ]}
          >
            <Text
              style={[
                styles.filterCounterText,
                filter === 'all' &&
                  styles.filterCounterTextActive,
              ]}
            >
              {visibleNotifications.length}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'unread' &&
              styles.filterButtonActive,
          ]}
          activeOpacity={0.8}
          onPress={() => setFilter('unread')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'unread' &&
                styles.filterTextActive,
            ]}
          >
            {t.unread}
          </Text>

          <View
            style={[
              styles.filterCounter,
              filter === 'unread' &&
                styles.filterCounterActive,
            ]}
          >
            <Text
              style={[
                styles.filterCounterText,
                filter === 'unread' &&
                  styles.filterCounterTextActive,
              ]}
            >
              {unreadCount}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {isUpdating && (
        <View style={styles.updatingIndicator}>
          <ActivityIndicator
            size="small"
            color={colors.primary}
          />
        </View>
      )}

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            {t.loadingNotifications}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          extraData={{
            language,
            busy,
            isDark,
          }}
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom: Math.max(
                spacing.xl,
                insets.bottom + 16
              ),
            },
            filteredNotifications.length === 0 &&
              styles.emptyList,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              enabled={!isUpdating}
              tintColor={colors.primary}
              colors={[colors.primary]}
              progressBackgroundColor={colors.white}
            />
          }
          ListHeaderComponent={
            visibleNotifications.length > 0
              ? renderErrorBanner()
              : undefined
          }
          renderItem={({ item }) => {
            const cfg =
              item.event === 'complaint_in_review'
                ? typeConfig.complaintInReview
                : item.event === 'complaint_accepted'
                  ? typeConfig.complaintAccepted
                  : item.event === 'complaint_rejected'
                    ? typeConfig.complaintRejected
                    : item.event === 'supported'
                ? typeConfig.supported
                : item.event === 'commented'
                  ? typeConfig.commented
                  : item.event === 'support_reply'
                    ? typeConfig.supportReply
                    : typeConfig[item.type] ||
                      typeConfig.info;

            const localizedTitle =
              getLocalizedNotificationTitle(
                item,
                language
              );

            const isSupportReply =
              item.event === 'support_reply';

            const isComplaint = isComplaintNotification(item.event);

            const isUnavailable =
              !isComplaint &&
              !isSupportReply &&
              (
                item.event === 'deleted' ||
                item.event === 'admin_deleted' ||
                !item.reportId
              );

            const actionLabel =
              !item.read
                ? t.unreadHint
                : isSupportReply
                  ? t.openSupport
                  : isComplaint
                    ? t.openComplaints
                    : isUnavailable
                    ? t.unavailable
                    : t.openReport;

            const actionIcon =
              !item.read
                ? 'checkmark-outline'
                : isUnavailable
                  ? 'information-circle-outline'
                  : 'chevron-forward';

            const actionColor =
              item.read && isUnavailable
                ? colors.textGray
                : colors.primary;

            return (
              <View
                style={[
                  styles.card,
                  !item.read &&
                    styles.unreadCard,
                ]}
              >
                <TouchableOpacity
                  style={styles.cardMain}
                  activeOpacity={0.8}
                  onPress={() =>
                    void handleNotificationPress(item)
                  }
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityLabel={localizedTitle}
                  accessibilityHint={actionLabel}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor:
                          cfg.color +
                          (isDark ? '25' : '15'),
                      },
                    ]}
                  >
                    <Ionicons
                      name={cfg.icon}
                      size={24}
                      color={cfg.color}
                    />
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.typeLabel}>
                        {cfg.label}
                      </Text>

                      {!item.read && (
                        <View
                          style={styles.unreadDot}
                        />
                      )}
                    </View>

                    <Text
                      style={[
                        styles.cardText,
                        !item.read &&
                          styles.unreadCardText,
                      ]}
                    >
                      {localizedTitle}
                    </Text>

                    <View style={styles.dateRow}>
                      <Ionicons
                        name="time-outline"
                        size={13}
                        color={
                          isDark
                            ? colors.textGray
                            : colors.textLight
                        }
                      />

                      <Text style={styles.cardDate}>
                        {formatDate(
                          item.createdAt,
                          language
                        )}
                      </Text>
                    </View>

                    <View style={styles.openReportRow}>
                      <Text
                        style={[
                          styles.openReportText,
                          {
                            color: actionColor,
                          },
                        ]}
                      >
                        {actionLabel}
                      </Text>

                      <Ionicons
                        name={actionIcon}
                        size={15}
                        color={actionColor}
                      />
                    </View>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  activeOpacity={0.7}
                  onPress={() =>
                    handleDelete(item)
                  }
                  disabled={busy}
                  accessibilityLabel={t.deleteLabel}
                  hitSlop={8}
                >
                  <Ionicons
                    name="close-outline"
                    size={20}
                    color={
                      isDark
                        ? colors.textGray
                        : colors.textLight
                    }
                  />
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            loadError &&
            visibleNotifications.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons
                    name="cloud-offline-outline"
                    size={48}
                    color={colors.error}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  {t.error}
                </Text>

                <Text style={styles.emptyText}>
                  {t.loadError}
                </Text>

                <TouchableOpacity
                  style={styles.showAllButton}
                  activeOpacity={0.8}
                  onPress={handleRetry}
                  disabled={busy}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={18}
                    color={colors.primary}
                  />

                  <Text style={styles.showAllText}>
                    {t.retry}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.empty}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons
                    name={
                      filter === 'unread'
                        ? 'checkmark-done-outline'
                        : 'notifications-off-outline'
                    }
                    size={48}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  {filter === 'unread'
                    ? t.emptyUnreadTitle
                    : t.emptyTitle}
                </Text>

                <Text style={styles.emptyText}>
                  {filter === 'unread'
                    ? t.emptyUnreadText
                    : t.emptyText}
                </Text>

                {filter === 'unread' &&
                  visibleNotifications.length > 0 && (
                    <TouchableOpacity
                      style={styles.showAllButton}
                      activeOpacity={0.8}
                      onPress={() =>
                        setFilter('all')
                      }
                    >
                      <Text style={styles.showAllText}>
                        {t.showAll}
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={17}
                        color={colors.primary}
                      />
                    </TouchableOpacity>
                  )}
              </View>
            )
          }
          ListFooterComponent={
            filteredNotifications.length > 0 ? (
              <View style={styles.footer}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={16}
                  color={
                    isDark
                      ? colors.textGray
                      : colors.textLight
                  }
                />

                <Text style={styles.footerText}>
                  {t.footer}
                </Text>
              </View>
            ) : undefined
          }
        />
      )}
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
      backgroundColor: colors.background,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      gap: 8,
    },

    headerContent: {
      flex: 1,
    },

    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    subtitle: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 5,
    },

    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    headerIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.white,
    },

    headerIconDisabled: {
      opacity: 0.65,
    },

    filters: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: spacing.md,
      paddingBottom: 20,
      paddingTop: 4,
    },

    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingHorizontal: 14,
      paddingVertical: 11,
      backgroundColor: colors.white,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
    },

    filterButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    filterText: {
      fontSize: fontSize.xs,
      fontWeight: '600',
      color: colors.textGray,
    },

    filterTextActive: {
      color: colors.onPrimary,
    },

    filterCounter: {
      minWidth: 21,
      height: 21,
      paddingHorizontal: 5,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
    },

    filterCounterActive: {
      backgroundColor: isDark
        ? 'rgba(0, 0, 0, 0.15)'
        : 'rgba(255, 255, 255, 0.22)',
    },

    filterCounterText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textGray,
    },

    filterCounterTextActive: {
      color: colors.onPrimary,
    },

    list: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.xl,
    },

    emptyList: {
      flexGrow: 1,
      justifyContent: 'center',
    },

    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      backgroundColor: colors.white,
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      marginBottom: spacing.sm + 4,
      borderWidth: 1,
      borderColor: isDark
        ? colors.border
        : 'transparent',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },

    cardMain: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },

    unreadCard: {
      borderColor:
        colors.primary +
        (isDark ? '65' : '35'),
      backgroundColor: colors.white,
    },

    iconWrap: {
      width: 46,
      height: 46,
      borderRadius: 23,
      alignItems: 'center',
      justifyContent: 'center',
    },

    cardBody: {
      flex: 1,
      paddingTop: 1,
    },

    cardTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 6,
    },

    typeLabel: {
      fontSize: fontSize.xs,
      fontWeight: '600',
      color: colors.textGray,
      flexShrink: 1,
    },

    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },

    cardText: {
      fontSize: fontSize.sm,
      color: colors.textDark,
      fontWeight: '400',
      lineHeight: 21,
      marginBottom: 10,
    },

    unreadCardText: {
      fontWeight: '600',
    },

    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },

    cardDate: {
      flexShrink: 1,
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
    },

    openReportRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 10,
    },

    openReportText: {
      fontSize: fontSize.xs,
      color: colors.primary,
      fontWeight: '600',
      flexShrink: 1,
    },

    deleteButton: {
      width: 26,
      height: 26,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: -4,
      marginRight: -4,
    },

    loading: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
    },

    loadingText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    updatingIndicator: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingBottom: 12,
    },

    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 32,
      marginBottom: 60,
    },

    emptyIconWrap: {
      width: 112,
      height: 112,
      borderRadius: 56,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        colors.primary +
        (isDark ? '20' : '12'),
      marginBottom: 24,
    },

    emptyTitle: {
      fontSize: 21,
      fontWeight: '700',
      color: colors.textDark,
      textAlign: 'center',
      marginBottom: 10,
    },

    emptyText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      textAlign: 'center',
      lineHeight: 22,
      maxWidth: 290,
    },

    showAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor:
        colors.primary +
        (isDark ? '20' : '12'),
      borderRadius: borderRadius.md,
      paddingHorizontal: 20,
      paddingVertical: 14,
      marginTop: 24,
    },

    showAllText: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.primary,
    },

    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingVertical: 20,
    },

    footerText: {
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
    },

    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: isDark
        ? '#3B2025'
        : '#FFF1F2',
      borderRadius: borderRadius.md,
      padding: 14,
      marginBottom: spacing.md,
    },

    errorBannerText: {
      flex: 1,
      fontSize: fontSize.xs,
      color: colors.error,
      fontWeight: '600',
      lineHeight: 18,
    },
  });
import Card from '@/components/Card';
import { useAuth } from '@/context/AuthContext';
import {
  getAppStatistics,
  type AppStatistics,
  type StatisticsAchievements,
} from '@/services/statisticsStorage';
import { supabase } from '@/services/supabase';
import {
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  RefreshControl,
  ScrollView,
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
    title: 'Статистика',
    back: 'Назад',
    refresh: 'Обновить статистику',
    loading: 'Загрузка статистики...',
    loadError: 'Не удалось загрузить статистику',
    loadErrorMessage: 'Проверьте подключение к интернету и попробуйте снова.',
    retry: 'Повторить',
    city: 'По городу',
    cityInfo: 'Статистика обращений жителей в QalaFix',
    totalReports: 'Всего обращений',
    almaty: 'По городу Алматы',
    resolved: 'Решено',
    noData: 'Нет данных',
    averageTime: 'Средний срок решения',
    noTimeData: 'Нет данных о сроках',
    averageTimeHint: 'По обращениям с известным сроком решения',
    lessThanHour: 'Менее часа',
    hours: 'ч',
    days: 'дн.',
    personal: 'Моя статистика',
    reports: 'Обращения',
    points: 'Мои баллы',
    rank: 'Моё место',
    resolvedReports: 'Решённые обращения',
    resolvedCount: (resolved: number, total: number) =>
      `${resolved} из ${total} обращений`,
    cityResolvedPercent: (percent: number) =>
      `${percent}% обращений`,
    categoriesTitle: 'Обращения по категориям',
    empty: 'Здесь появится статистика после создания первого обращения',
    statusesTitle: 'Обращения по статусам',
    newStatus: 'Новые',
    progressStatus: 'В работе',
    rejectedStatus: 'Отклонено',
    pointsTitle: 'Как начисляются баллы',
    newReport: 'Новое обращение',
    newReportDescription: 'За создание обращения',
    resolvedReport: 'Решённое обращение',
    resolvedReportDescription: 'За устранение проблемы',
    achievementsTitle: 'Мои достижения',
    achievementsCount: (count: number, total: number) =>
      `${count} из ${total} достижений`,
    unlocked: 'Получено',
    locked: 'Закрыто',
    footer: 'Статистика обновляется на основе данных QalaFix. Баллы и достижения рассчитываются по текущим обращениям вашего аккаунта.',
    categories: {
      trash: 'Мусор',
      roads: 'Дороги',
      lights: 'Уличное освещение',
      stops: 'Остановки',
      playgrounds: 'Детские площадки',
      other: 'Другое',
    },
    achievements: {
      firstReport: {
        title: 'Первый шаг',
        description: 'Создать 1 обращение',
      },
      fiveReports: {
        title: 'Активный житель',
        description: 'Создать 5 обращений',
      },
      tenReports: {
        title: 'Защитник города',
        description: 'Создать 10 обращений',
      },
      firstResolved: {
        title: 'Первая победа',
        description: '1 решённое обращение',
      },
      fiveResolved: {
        title: 'Герой города',
        description: '5 решённых обращений',
      },
      hundredPoints: {
        title: 'Сотня баллов',
        description: 'Набрать 100 баллов',
      },
    },
  },
  kk: {
    title: 'Статистика',
    back: 'Артқа',
    refresh: 'Статистиканы жаңарту',
    loading: 'Статистика жүктелуде...',
    loadError: 'Статистиканы жүктеу мүмкін болмады',
    loadErrorMessage: 'Интернет байланысын тексеріп, қайталап көріңіз.',
    retry: 'Қайталау',
    city: 'Қала бойынша',
    cityInfo: 'QalaFix жүйесіндегі тұрғындар өтініштерінің статистикасы',
    totalReports: 'Барлық өтініштер',
    almaty: 'Алматы қаласы бойынша',
    resolved: 'Шешілді',
    noData: 'Деректер жоқ',
    averageTime: 'Шешудің орташа мерзімі',
    noTimeData: 'Мерзімдер туралы деректер жоқ',
    averageTimeHint: 'Шешілу мерзімі белгілі өтініштер бойынша',
    lessThanHour: 'Бір сағаттан аз',
    hours: 'сағ.',
    days: 'күн',
    personal: 'Менің статистикам',
    reports: 'Өтініштер',
    points: 'Менің ұпайларым',
    rank: 'Менің орным',
    resolvedReports: 'Шешілген өтініштер',
    resolvedCount: (resolved: number, total: number) =>
      `${total} өтініштің ${resolved}-і шешілді`,
    cityResolvedPercent: (percent: number) =>
      `Өтініштердің ${percent}%-ы`,
    categoriesTitle: 'Санаттар бойынша өтініштер',
    empty: 'Алғашқы өтініш жасалғаннан кейін статистика осы жерде пайда болады',
    statusesTitle: 'Мәртебелер бойынша өтініштер',
    newStatus: 'Жаңа',
    progressStatus: 'Орындалуда',
    rejectedStatus: 'Қабылданбады',
    pointsTitle: 'Ұпайлар қалай есептеледі',
    newReport: 'Жаңа өтініш',
    newReportDescription: 'Өтініш жасағаны үшін',
    resolvedReport: 'Шешілген өтініш',
    resolvedReportDescription: 'Мәселені шешкені үшін',
    achievementsTitle: 'Менің жетістіктерім',
    achievementsCount: (count: number, total: number) =>
      `${total} жетістіктің ${count}-і`,
    unlocked: 'Алынды',
    locked: 'Жабық',
    footer: 'Статистика QalaFix деректері негізінде жаңартылады. Ұпайлар мен жетістіктер аккаунтыңыздағы ағымдағы өтініштер бойынша есептеледі.',
    categories: {
      trash: 'Қоқыс',
      roads: 'Жолдар',
      lights: 'Көше жарықтандыруы',
      stops: 'Аялдамалар',
      playgrounds: 'Балалар алаңдары',
      other: 'Басқа',
    },
    achievements: {
      firstReport: {
        title: 'Алғашқы қадам',
        description: '1 өтініш жасау',
      },
      fiveReports: {
        title: 'Белсенді тұрғын',
        description: '5 өтініш жасау',
      },
      tenReports: {
        title: 'Қала қорғаушысы',
        description: '10 өтініш жасау',
      },
      firstResolved: {
        title: 'Алғашқы жеңіс',
        description: '1 шешілген өтініш',
      },
      fiveResolved: {
        title: 'Қала батыры',
        description: '5 шешілген өтініш',
      },
      hundredPoints: {
        title: 'Жүз ұпай',
        description: '100 ұпай жинау',
      },
    },
  },
  en: {
    title: 'Statistics',
    back: 'Back',
    refresh: 'Refresh statistics',
    loading: 'Loading statistics...',
    loadError: 'Unable to load statistics',
    loadErrorMessage: 'Check your internet connection and try again.',
    retry: 'Try again',
    city: 'City statistics',
    cityInfo: 'Statistics for reports submitted through QalaFix',
    totalReports: 'Total reports',
    almaty: 'Across Almaty',
    resolved: 'Resolved',
    noData: 'No data',
    averageTime: 'Average resolution time',
    noTimeData: 'No resolution time data',
    averageTimeHint: 'Based on reports with known resolution times',
    lessThanHour: 'Less than an hour',
    hours: 'h',
    days: 'd',
    personal: 'My statistics',
    reports: 'Reports',
    points: 'My points',
    rank: 'My rank',
    resolvedReports: 'Resolved reports',
    resolvedCount: (resolved: number, total: number) =>
      `${resolved} of ${total} reports`,
    cityResolvedPercent: (percent: number) =>
      `${percent}% of reports`,
    categoriesTitle: 'Reports by category',
    empty: 'Statistics will appear here after you create your first report',
    statusesTitle: 'Reports by status',
    newStatus: 'New',
    progressStatus: 'In progress',
    rejectedStatus: 'Rejected',
    pointsTitle: 'How points are earned',
    newReport: 'New report',
    newReportDescription: 'For creating a report',
    resolvedReport: 'Resolved report',
    resolvedReportDescription: 'For resolving an issue',
    achievementsTitle: 'My achievements',
    achievementsCount: (count: number, total: number) =>
      `${count} of ${total} achievements`,
    unlocked: 'Unlocked',
    locked: 'Locked',
    footer: 'Statistics are updated using QalaFix data. Points and achievements are calculated from the current reports in your account.',
    categories: {
      trash: 'Waste',
      roads: 'Roads',
      lights: 'Street lighting',
      stops: 'Bus stops',
      playgrounds: 'Playgrounds',
      other: 'Other',
    },
    achievements: {
      firstReport: {
        title: 'First step',
        description: 'Create 1 report',
      },
      fiveReports: {
        title: 'Active citizen',
        description: 'Create 5 reports',
      },
      tenReports: {
        title: 'City guardian',
        description: 'Create 10 reports',
      },
      firstResolved: {
        title: 'First victory',
        description: '1 resolved report',
      },
      fiveResolved: {
        title: 'City hero',
        description: '5 resolved reports',
      },
      hundredPoints: {
        title: 'Century club',
        description: 'Earn 100 points',
      },
    },
  },
};

const categories = [
  { id: 'trash' },
  { id: 'roads' },
  { id: 'lights' },
  { id: 'stops' },
  { id: 'playgrounds' },
  { id: 'other' },
] as const;

type AchievementDefinition = {
  id: keyof StatisticsAchievements;
  icon: keyof typeof Ionicons.glyphMap;
  color: 'primary' | 'success' | 'warning';
};

const achievementDefinitions: AchievementDefinition[] = [
  {
    id: 'firstReport',
    icon: 'flag-outline',
    color: 'primary',
  },
  {
    id: 'fiveReports',
    icon: 'star-outline',
    color: 'warning',
  },
  {
    id: 'tenReports',
    icon: 'shield-checkmark-outline',
    color: 'primary',
  },
  {
    id: 'firstResolved',
    icon: 'checkmark-circle-outline',
    color: 'success',
  },
  {
    id: 'fiveResolved',
    icon: 'medal-outline',
    color: 'success',
  },
  {
    id: 'hundredPoints',
    icon: 'flash-outline',
    color: 'warning',
  },
];

function formatAverageTime(
  hours: number | null,
  language: 'ru' | 'kk' | 'en'
): string {
  const t = translations[language];

  if (hours === null) {
    return '—';
  }

  if (hours < 1) {
    return t.lessThanHour;
  }

  const locale =
    language === 'ru'
      ? 'ru-RU'
      : language === 'kk'
        ? 'kk-KZ'
        : 'en-US';

  const formatter = new Intl.NumberFormat(
    locale,
    {
      maximumFractionDigits: 1,
    }
  );

  if (hours < 24) {
    return `${formatter.format(hours)} ${t.hours}`;
  }

  return `${formatter.format(hours / 24)} ${t.days}`;
}

export default function StatisticsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { user } = useAuth();

  const userId = user?.id;

  const {
    colors,
    language,
    isDark,
  } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const [statistics, setStatistics] =
    useState<AppStatistics | null>(null);

  const [loadedUserId, setLoadedUserId] =
    useState<string | undefined>();

  const [isLoading, setIsLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loadError, setLoadError] =
    useState(false);

  const refreshRef = useRef<
    ((manual?: boolean) => void) | null
  >(null);

  const userIdRef = useRef(userId);

  const focusVersionRef = useRef(0);

  userIdRef.current = userId;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let loading = false;
      let pending = false;

      let debounceTimer:
        | ReturnType<typeof setTimeout>
        | undefined;

      const focusVersion =
        ++focusVersionRef.current;

      setStatistics(null);
      setLoadedUserId(undefined);
      setIsLoading(true);
      setRefreshing(false);
      setLoadError(false);

      if (!userId) {
        setIsLoading(false);
        refreshRef.current = null;

        return () => {
          active = false;
        };
      }

      const isActive = () =>
        active &&
        userIdRef.current === userId &&
        focusVersionRef.current === focusVersion;

      const loadStatistics = async (
        manual = false
      ) => {
        if (!isActive()) {
          return;
        }

        if (manual) {
          setRefreshing(true);
        }

        if (loading) {
          pending = true;
          return;
        }

        loading = true;
        pending = false;

        try {
          const result =
            await getAppStatistics();

          if (!isActive()) {
            return;
          }

          setStatistics(result);
          setLoadedUserId(userId);
          setLoadError(false);
        } catch (error) {
          if (isActive()) {
            console.error(
              'Ошибка загрузки статистики:',
              error
            );

            setLoadError(true);
          }
        } finally {
          loading = false;

          if (isActive()) {
            setIsLoading(false);

            if (pending) {
              pending = false;

              void loadStatistics();
            } else {
              setRefreshing(false);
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

          void loadStatistics();
        }, REALTIME_DEBOUNCE);
      };

      refreshRef.current = (
        manual = false
      ) => {
        void loadStatistics(manual);
      };

      void loadStatistics();

      const channel = supabase
        .channel(
          `qalafix-statistics-${userId}-${Date.now()}-${focusVersion}`
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'reports',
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
              'Ошибка Realtime статистики:',
              status
            );
          }
        });

      const interval = setInterval(() => {
        if (
          AppState.currentState === 'active'
        ) {
          void loadStatistics();
        }
      }, REFRESH_INTERVAL);

      const subscription =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              scheduleRefresh();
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
    }, [userId])
  );

  const handleRefresh = useCallback(() => {
    refreshRef.current?.(true);
  }, []);

  const visibleStatistics =
    userId && loadedUserId === userId
      ? statistics
      : null;

  const personal =
    visibleStatistics?.personal;

  const city =
    visibleStatistics?.city;

  const achievements =
    visibleStatistics?.achievements;

  const categoryStatistics = useMemo(() => {
    return categories.map((category) => {
      const value =
        personal?.categories[category.id] ?? 0;

      const total = personal?.total ?? 0;

      const pct =
        total > 0
          ? Math.min(
              100,
              (value / total) * 100
            )
          : 0;

      return {
        ...category,
        value,
        pct,
      };
    });
  }, [personal]);

  const unlockedCount = useMemo(() => {
    if (!achievements) {
      return 0;
    }

    return achievementDefinitions.filter(
      (achievement) =>
        achievements[achievement.id]
    ).length;
  }, [achievements]);

  const achievementsPercent =
    Math.round(
      (
        unlockedCount /
        achievementDefinitions.length
      ) * 100
    );

  const statuses = [
    {
      id: 'new',
      label: t.newStatus,
      value: personal?.newReports ?? 0,
      color: colors.error,
      icon: 'document-text-outline' as const,
    },
    {
      id: 'progress',
      label: t.progressStatus,
      value: personal?.inProgress ?? 0,
      color: colors.warning,
      icon: 'time-outline' as const,
    },
    {
      id: 'resolved',
      label: t.resolved,
      value: personal?.resolved ?? 0,
      color: colors.success,
      icon: 'checkmark-circle-outline' as const,
    },
  ];

  const iconOpacity =
    isDark ? '25' : '15';

  const mutedColor =
    isDark
      ? colors.textGray
      : colors.textLight;

  const renderError = () => (
    <View style={styles.errorBanner}>
      <Ionicons
        name="cloud-offline-outline"
        size={22}
        color={colors.error}
      />

      <View style={styles.errorContent}>
        <Text style={styles.errorTitle}>
          {t.loadError}
        </Text>

        <Text style={styles.errorMessage}>
          {t.loadErrorMessage}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleRefresh}
        disabled={refreshing}
        style={styles.retryButton}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={t.retry}
      >
        {refreshing ? (
          <ActivityIndicator
            size="small"
            color={colors.primary}
          />
        ) : (
          <Ionicons
            name="refresh-outline"
            size={22}
            color={colors.primary}
          />
        )}
      </TouchableOpacity>
    </View>
  );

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
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t.back}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.textDark}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {t.title}
        </Text>

        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.7}
          onPress={handleRefresh}
          disabled={refreshing || isLoading}
          accessibilityRole="button"
          accessibilityLabel={t.refresh}
        >
          {refreshing ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
            />
          ) : (
            <Ionicons
              name="refresh-outline"
              size={22}
              color={colors.textDark}
            />
          )}
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            {t.loading}
          </Text>
        </View>
      ) : !visibleStatistics ||
        !personal ||
        !city ||
        !achievements ? (
        <View style={styles.errorContainer}>
          <View style={styles.errorIcon}>
            <Ionicons
              name="cloud-offline-outline"
              size={38}
              color={colors.error}
            />
          </View>

          <Text style={styles.fullErrorTitle}>
            {t.loadError}
          </Text>

          <Text style={styles.fullErrorMessage}>
            {t.loadErrorMessage}
          </Text>

          <TouchableOpacity
            style={[
              styles.fullRetryButton,
              refreshing && {
                opacity: 0.6,
              },
            ]}
            onPress={handleRefresh}
            disabled={refreshing}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t.retry}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={colors.onPrimary}
              />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={colors.onPrimary}
              />
            )}

            <Text style={styles.fullRetryText}>
              {t.retry}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingBottom: Math.max(
                spacing.xxl,
                insets.bottom + 24
              ),
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
              progressBackgroundColor={
                colors.white
              }
            />
          }
        >
          {loadError && renderError()}

          <Text style={styles.sectionTitle}>
            {t.city}
          </Text>

          <View style={styles.cityInfo}>
            <Ionicons
              name="information-circle-outline"
              size={17}
              color={colors.primary}
            />

            <Text style={styles.cityInfoText}>
              {t.cityInfo}
            </Text>
          </View>

          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <View style={styles.cityIcon}>
                <Ionicons
                  name="business-outline"
                  size={22}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.statNum}>
                {city.total}
              </Text>

              <Text style={styles.statLabel}>
                {t.totalReports}
              </Text>

              <Text style={styles.statHint}>
                {t.almaty}
              </Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[
                  styles.cityIcon,
                  {
                    backgroundColor:
                      colors.success + iconOpacity,
                  },
                ]}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={22}
                  color={colors.success}
                />
              </View>

              <Text style={styles.statNum}>
                {city.resolved}
              </Text>

              <Text style={styles.statLabel}>
                {t.resolved}
              </Text>

              <Text style={styles.statHint}>
                {city.total > 0
                  ? t.cityResolvedPercent(
                      city.resolvedPercent
                    )
                  : t.noData}
              </Text>
            </Card>
          </View>

          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <View style={styles.averageRow}>
                <View
                  style={[
                    styles.cityIcon,
                    {
                      backgroundColor:
                        colors.warning +
                        iconOpacity,
                      marginBottom: 0,
                    },
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={23}
                    color={colors.warning}
                  />
                </View>

                <View style={styles.averageContent}>
                  <Text
                    style={styles.statNum}
                    adjustsFontSizeToFit
                    numberOfLines={1}
                  >
                    {formatAverageTime(
                      city.averageResolutionHours,
                      language
                    )}
                  </Text>

                  <Text style={styles.statLabel}>
                    {t.averageTime}
                  </Text>

                  <Text style={styles.statHint}>
                    {city.averageResolutionHours === null
                      ? t.noTimeData
                      : t.averageTimeHint}
                  </Text>
                </View>
              </View>
            </Card>
          </View>

          <Text style={styles.sectionTitle}>
            {t.personal}
          </Text>

          <View style={styles.statsRow}>
            <Card style={styles.personalStatCard}>
              <View
                style={[
                  styles.personalIcon,
                  {
                    backgroundColor:
                      colors.primary + iconOpacity,
                  },
                ]}
              >
                <Ionicons
                  name="document-text-outline"
                  size={23}
                  color={colors.primary}
                />
              </View>

              <Text
                style={styles.personalStatNum}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {personal.total}
              </Text>

              <Text style={styles.personalStatLabel}>
                {t.reports}
              </Text>
            </Card>

            <Card style={styles.personalStatCard}>
              <View
                style={[
                  styles.personalIcon,
                  {
                    backgroundColor:
                      colors.warning + iconOpacity,
                  },
                ]}
              >
                <Ionicons
                  name="flash-outline"
                  size={23}
                  color={colors.warning}
                />
              </View>

              <Text
                style={styles.personalStatNum}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {personal.points}
              </Text>

              <Text style={styles.personalStatLabel}>
                {t.points}
              </Text>
            </Card>

            <Card style={styles.personalStatCard}>
              <View
                style={[
                  styles.personalIcon,
                  {
                    backgroundColor:
                      colors.success + iconOpacity,
                  },
                ]}
              >
                <Ionicons
                  name="trophy-outline"
                  size={23}
                  color={colors.success}
                />
              </View>

              <Text
                style={styles.personalStatNum}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {personal.rank === null
                  ? '—'
                  : `#${personal.rank}`}
              </Text>

              <Text style={styles.personalStatLabel}>
                {t.rank}
              </Text>
            </Card>
          </View>

          <Card style={styles.efficiencyCard}>
            <View style={styles.efficiencyHeader}>
              <View style={styles.efficiencyIcon}>
                <Ionicons
                  name="trending-up-outline"
                  size={24}
                  color={colors.success}
                />
              </View>

              <View style={styles.efficiencyContent}>
                <Text style={styles.efficiencyTitle}>
                  {t.resolvedReports}
                </Text>

                <Text style={styles.efficiencyHint}>
                  {t.resolvedCount(
                    personal.resolved,
                    personal.total
                  )}
                </Text>
              </View>

              <Text style={styles.efficiencyPercent}>
                {personal.resolvedPercent}%
              </Text>
            </View>

            <View style={styles.efficiencyTrack}>
              <View
                style={[
                  styles.efficiencyFill,
                  {
                    width:
                      `${personal.resolvedPercent}%`,
                  },
                ]}
              />
            </View>
          </Card>

          <Text style={styles.sectionTitle}>
            {t.categoriesTitle}
          </Text>

          <Card style={styles.categoriesCard}>
            {personal.total === 0 && (
              <View style={styles.emptyInfo}>
                <Ionicons
                  name="bar-chart-outline"
                  size={28}
                  color={mutedColor}
                />

                <Text style={styles.emptyInfoText}>
                  {t.empty}
                </Text>
              </View>
            )}

            {categoryStatistics.map(
              (category, index) => (
                <View
                  key={category.id}
                  style={[
                    styles.catRow,
                    index ===
                      categoryStatistics.length - 1 && {
                      marginBottom: 0,
                    },
                  ]}
                >
                  <View style={styles.catHeader}>
                    <Text style={styles.catName}>
                      {t.categories[category.id]}
                    </Text>

                    <View style={styles.catNumbers}>
                      <Text style={styles.catPercent}>
                        {Math.round(category.pct)}%
                      </Text>

                      <Text style={styles.catValue}>
                        {category.value}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.catBarWrap}>
                    <View
                      style={[
                        styles.catBar,
                        {
                          width: `${category.pct}%`,
                          backgroundColor:
                            colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              )
            )}
          </Card>

          <Text style={styles.sectionTitle}>
            {t.statusesTitle}
          </Text>

          <Card style={styles.statusCard}>
            <View style={styles.statusRow}>
              {statuses.map((status) => (
                <View
                  key={status.id}
                  style={styles.statusItem}
                >
                  <View
                    style={[
                      styles.statusCircle,
                      {
                        backgroundColor:
                          status.color +
                          (isDark ? '25' : '18'),
                      },
                    ]}
                  >
                    <Ionicons
                      name={status.icon}
                      size={26}
                      color={status.color}
                    />
                  </View>

                  <Text style={styles.statusNum}>
                    {status.value}
                  </Text>

                  <Text style={styles.statusLabel}>
                    {status.label}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.statusDivider} />

            <View style={styles.statusBar}>
              {personal.total > 0 &&
                statuses.map((status) => {
                  if (status.value === 0) {
                    return null;
                  }

                  return (
                    <View
                      key={status.id}
                      style={{
                        flex: status.value,
                        height: '100%',
                        backgroundColor:
                          status.color,
                      }}
                    />
                  );
                })}

              {personal.rejected > 0 && (
                <View
                  style={{
                    flex: personal.rejected,
                    height: '100%',
                    backgroundColor:
                      colors.textLight,
                  }}
                />
              )}
            </View>

            {personal.rejected > 0 && (
              <View style={styles.rejectedRow}>
                <View style={styles.rejectedDot} />

                <Text style={styles.otherStatusText}>
                  {t.rejectedStatus}:{' '}
                  {personal.rejected}
                </Text>
              </View>
            )}

            <View style={styles.statusTotalRow}>
              <Text style={styles.statusTotalLabel}>
                {t.totalReports}
              </Text>

              <Text style={styles.statusTotalValue}>
                {personal.total}
              </Text>
            </View>
          </Card>

          <Text style={styles.sectionTitle}>
            {t.achievementsTitle}
          </Text>

          <Card style={styles.achievementsCard}>
            <View style={styles.achievementsHeader}>
              <View style={styles.achievementsHeaderIcon}>
                <Ionicons
                  name="trophy-outline"
                  size={25}
                  color={colors.warning}
                />
              </View>

              <View style={styles.achievementsHeaderContent}>
                <Text style={styles.achievementsHeaderTitle}>
                  {t.achievementsTitle}
                </Text>

                <Text style={styles.achievementsHeaderHint}>
                  {t.achievementsCount(
                    unlockedCount,
                    achievementDefinitions.length
                  )}
                </Text>
              </View>

              <Text style={styles.achievementsPercent}>
                {achievementsPercent}%
              </Text>
            </View>

            <View style={styles.achievementsTrack}>
              <View
                style={[
                  styles.achievementsFill,
                  {
                    width:
                      `${achievementsPercent}%`,
                  },
                ]}
              />
            </View>

            <View style={styles.achievementsDivider} />

            <View style={styles.achievementsGrid}>
              {achievementDefinitions.map(
                (achievement) => {
                  const unlocked =
                    achievements[achievement.id];

                  const achievementColor =
                    colors[achievement.color];

                  const translation =
                    t.achievements[achievement.id];

                  return (
                    <View
                      key={achievement.id}
                      style={styles.achievementItem}
                    >
                      <View
                        style={[
                          styles.achievementCircle,
                          {
                            backgroundColor:
                              unlocked
                                ? achievementColor +
                                  (isDark ? '25' : '15')
                                : colors.background,
                            borderColor:
                              unlocked
                                ? achievementColor + '35'
                                : colors.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name={
                            unlocked
                              ? achievement.icon
                              : 'lock-closed-outline'
                          }
                          size={30}
                          color={
                            unlocked
                              ? achievementColor
                              : mutedColor
                          }
                        />

                        {unlocked && (
                          <View
                            style={styles.achievementCheck}
                          >
                            <Ionicons
                              name="checkmark"
                              size={12}
                              color={colors.white}
                            />
                          </View>
                        )}
                      </View>

                      <Text
                        style={[
                          styles.achievementTitle,
                          !unlocked && {
                            color: colors.textGray,
                          },
                        ]}
                      >
                        {translation.title}
                      </Text>

                      <Text
                        style={styles.achievementDescription}
                      >
                        {translation.description}
                      </Text>

                      <View
                        style={[
                          styles.achievementBadge,
                          {
                            backgroundColor:
                              unlocked
                                ? colors.success +
                                  iconOpacity
                                : colors.background,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.achievementBadgeText,
                            {
                              color: unlocked
                                ? colors.success
                                : colors.textGray,
                            },
                          ]}
                        >
                          {unlocked
                            ? t.unlocked
                            : t.locked}
                        </Text>
                      </View>
                    </View>
                  );
                }
              )}
            </View>
          </Card>

          <Text style={styles.sectionTitle}>
            {t.pointsTitle}
          </Text>

          <Card style={styles.pointsCard}>
            <View style={styles.pointsRow}>
              <View
                style={[
                  styles.pointsIcon,
                  {
                    backgroundColor:
                      colors.primary + iconOpacity,
                  },
                ]}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={23}
                  color={colors.primary}
                />
              </View>

              <View style={styles.pointsContent}>
                <Text style={styles.pointsTitle}>
                  {t.newReport}
                </Text>

                <Text style={styles.pointsDescription}>
                  {t.newReportDescription}
                </Text>
              </View>

              <Text style={styles.pointsValue}>
                +10
              </Text>
            </View>

            <View style={styles.pointsDivider} />

            <View style={styles.pointsRow}>
              <View
                style={[
                  styles.pointsIcon,
                  {
                    backgroundColor:
                      colors.success + iconOpacity,
                  },
                ]}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={23}
                  color={colors.success}
                />
              </View>

              <View style={styles.pointsContent}>
                <Text style={styles.pointsTitle}>
                  {t.resolvedReport}
                </Text>

                <Text style={styles.pointsDescription}>
                  {t.resolvedReportDescription}
                </Text>
              </View>

              <Text style={styles.pointsValue}>
                +25
              </Text>
            </View>
          </Card>

          <View style={styles.footerInfo}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={mutedColor}
            />

            <Text style={styles.footerText}>
              {t.footer}
            </Text>
          </View>
        </ScrollView>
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
    },

    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.white,
    },

    headerTitle: {
      fontSize: fontSize.lg,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    scroll: {
      paddingHorizontal: spacing.md,
      paddingTop: 4,
      paddingBottom: spacing.xxl,
    },

    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
    },

    loadingText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    errorContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
      gap: 12,
    },

    errorIcon: {
      width: 80,
      height: 80,
      borderRadius: 28,
      backgroundColor:
        colors.error + (isDark ? '25' : '12'),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },

    fullErrorTitle: {
      fontSize: fontSize.lg,
      fontWeight: '700',
      color: colors.textDark,
      textAlign: 'center',
    },

    fullErrorMessage: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      textAlign: 'center',
      lineHeight: 21,
    },

    fullRetryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: colors.primary,
      marginTop: 10,
    },

    fullRetryText: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.onPrimary,
    },

    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 14,
      borderRadius: 14,
      backgroundColor:
        colors.error + (isDark ? '20' : '0D'),
      marginBottom: 8,
    },

    errorContent: {
      flex: 1,
    },

    errorTitle: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.error,
    },

    errorMessage: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      lineHeight: 17,
      marginTop: 4,
    },

    retryButton: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.textDark,
      marginTop: 22,
      marginBottom: 12,
    },

    cityInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      backgroundColor:
        colors.primary + (isDark ? '20' : '10'),
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 12,
    },

    cityInfoText: {
      flex: 1,
      fontSize: fontSize.xs,
      color: colors.primary,
    },

    statsRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 10,
    },

    statCard: {
      flex: 1,
      marginBottom: 0,
      paddingVertical: 18,
      paddingHorizontal: 16,
    },

    cityIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor:
        colors.primary + (isDark ? '25' : '15'),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },

    statNum: {
      fontSize: 26,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    statLabel: {
      fontSize: fontSize.sm,
      fontWeight: '500',
      color: colors.textDark,
      marginTop: 5,
    },

    statHint: {
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
      marginTop: 5,
    },

    averageRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
    },

    averageContent: {
      flex: 1,
    },

    personalStatCard: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 20,
      paddingHorizontal: 6,
      minHeight: 140,
      marginBottom: 0,
    },

    personalIcon: {
      width: 44,
      height: 44,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },

    personalStatNum: {
      fontSize: 26,
      fontWeight: 'bold',
      color: colors.textDark,
      textAlign: 'center',
      maxWidth: '100%',
    },

    personalStatLabel: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      textAlign: 'center',
      marginTop: 6,
    },

    efficiencyCard: {
      padding: 18,
      marginTop: 4,
      marginBottom: 0,
    },

    efficiencyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 18,
    },

    efficiencyIcon: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor:
        colors.success + (isDark ? '25' : '15'),
      alignItems: 'center',
      justifyContent: 'center',
    },

    efficiencyContent: {
      flex: 1,
    },

    efficiencyTitle: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.textDark,
    },

    efficiencyHint: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 5,
    },

    efficiencyPercent: {
      fontSize: 23,
      fontWeight: 'bold',
      color: colors.success,
    },

    efficiencyTrack: {
      height: 9,
      borderRadius: 5,
      backgroundColor: isDark
        ? colors.border
        : colors.background,
      overflow: 'hidden',
    },

    efficiencyFill: {
      height: '100%',
      borderRadius: 5,
      backgroundColor: colors.success,
    },

    categoriesCard: {
      paddingHorizontal: 18,
      paddingVertical: 20,
      marginBottom: 0,
    },

    catRow: {
      marginBottom: 20,
    },

    catHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 9,
      gap: 10,
    },

    catName: {
      flex: 1,
      fontSize: fontSize.sm,
      fontWeight: '500',
      color: colors.textDark,
    },

    catNumbers: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    catPercent: {
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
    },

    catValue: {
      minWidth: 24,
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.textDark,
      textAlign: 'right',
    },

    catBarWrap: {
      height: 8,
      backgroundColor: isDark
        ? colors.border
        : colors.background,
      borderRadius: 4,
      overflow: 'hidden',
    },

    catBar: {
      height: '100%',
      borderRadius: 4,
    },

    emptyInfo: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      paddingHorizontal: 16,
      marginBottom: 22,
      backgroundColor: colors.background,
      borderRadius: 14,
      gap: 10,
    },

    emptyInfoText: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      textAlign: 'center',
      lineHeight: 18,
    },

    statusCard: {
      paddingHorizontal: 16,
      paddingVertical: 22,
      marginBottom: 0,
    },

    statusRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      gap: 8,
    },

    statusItem: {
      flex: 1,
      alignItems: 'center',
      gap: 8,
    },

    statusCircle: {
      width: 58,
      height: 58,
      borderRadius: 29,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 3,
    },

    statusLabel: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      textAlign: 'center',
    },

    statusNum: {
      fontSize: 25,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    statusDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginTop: 22,
      marginBottom: 18,
    },

    statusBar: {
      flexDirection: 'row',
      height: 10,
      borderRadius: 5,
      backgroundColor: isDark
        ? colors.border
        : colors.background,
      overflow: 'hidden',
    },

    rejectedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 12,
    },

    rejectedDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.textLight,
    },

    otherStatusText: {
      fontSize: fontSize.xs,
      color: colors.textGray,
    },

    statusTotalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 14,
      gap: 8,
    },

    statusTotalLabel: {
      flexShrink: 1,
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    statusTotalValue: {
      fontSize: fontSize.md,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    achievementsCard: {
      paddingHorizontal: 16,
      paddingVertical: 20,
      marginBottom: 0,
    },

    achievementsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 18,
    },

    achievementsHeaderIcon: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor:
        colors.warning + (isDark ? '25' : '15'),
      alignItems: 'center',
      justifyContent: 'center',
    },

    achievementsHeaderContent: {
      flex: 1,
    },

    achievementsHeaderTitle: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.textDark,
    },

    achievementsHeaderHint: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 5,
    },

    achievementsPercent: {
      fontSize: 23,
      fontWeight: 'bold',
      color: colors.warning,
    },

    achievementsTrack: {
      height: 9,
      borderRadius: 5,
      backgroundColor: isDark
        ? colors.border
        : colors.background,
      overflow: 'hidden',
    },

    achievementsFill: {
      height: '100%',
      borderRadius: 5,
      backgroundColor: colors.warning,
    },

    achievementsDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginTop: 22,
      marginBottom: 22,
    },

    achievementsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 24,
    },

    achievementItem: {
      width: '33.3333%',
      alignItems: 'center',
      paddingHorizontal: 5,
    },

    achievementCircle: {
      width: 66,
      height: 66,
      borderRadius: 33,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },

    achievementCheck: {
      position: 'absolute',
      right: -1,
      bottom: -1,
      width: 21,
      height: 21,
      borderRadius: 11,
      backgroundColor: colors.success,
      borderWidth: 2,
      borderColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },

    achievementTitle: {
      fontSize: fontSize.xs,
      fontWeight: '700',
      color: colors.textDark,
      textAlign: 'center',
      minHeight: 34,
      lineHeight: 17,
    },

    achievementDescription: {
      fontSize: 10,
      color: colors.textGray,
      textAlign: 'center',
      lineHeight: 15,
      minHeight: 30,
      marginTop: 4,
    },

    achievementBadge: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
      marginTop: 7,
    },

    achievementBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      textAlign: 'center',
    },

    pointsCard: {
      paddingHorizontal: 16,
      paddingVertical: 18,
      marginBottom: 0,
    },

    pointsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    pointsIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },

    pointsContent: {
      flex: 1,
    },

    pointsTitle: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.textDark,
    },

    pointsDescription: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 4,
    },

    pointsValue: {
      fontSize: fontSize.lg,
      fontWeight: 'bold',
      color: colors.success,
    },

    pointsDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 16,
    },

    footerInfo: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: 7,
      paddingHorizontal: 12,
      marginTop: 22,
      marginBottom: 8,
    },

    footerText: {
      flex: 1,
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
      lineHeight: 18,
    },
  });
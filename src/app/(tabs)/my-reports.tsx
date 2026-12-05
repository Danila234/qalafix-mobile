import { localizeCategoryTitle } from '@/constants/categories';
import { useQalaAlert } from '@/context/AlertContext';
import {
  deleteSavedReport,
  getSavedReports,
  type SavedReport,
} from '@/services/reportStorage';
import { supabase } from '@/services/supabase';
import { useSettings, type ThemeColors } from '@/theme';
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
  FlatList,
  Image,
  Platform,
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
    title: 'Мои обращения',
    subtitle: 'История ваших сообщений о проблемах',
    deleteTitle: 'Удалить обращение?',
    deleteMessage: 'Обращение будет удалено из списка и с карты.',
    cancel: 'Отмена',
    delete: 'Удалить',
    deleteLabel: 'Удалить обращение',
    error: 'Ошибка',
    deleteError: 'Не удалось удалить обращение.',
    loadError: 'Не удалось загрузить обращения',
    loadErrorMessage: 'Проверьте подключение к интернету и попробуйте снова.',
    retry: 'Повторить',
    status: 'На рассмотрении',
    statusProgress: 'В работе',
    statusResolved: 'Решено',
    statusRejected: 'Отклонено',
    statusUnknown: 'Неизвестно',
    emptyTitle: 'Пока нет обращений',
    emptySubtitle: 'Сообщите о проблеме в городе, и она появится здесь',
    createReport: 'Создать обращение',
  },
  kk: {
    title: 'Менің өтініштерім',
    subtitle: 'Мәселелер туралы хабарламаларыңыздың тарихы',
    deleteTitle: 'Өтінішті жою керек пе?',
    deleteMessage: 'Өтініш тізімнен және картадан жойылады.',
    cancel: 'Бас тарту',
    delete: 'Жою',
    deleteLabel: 'Өтінішті жою',
    error: 'Қате',
    deleteError: 'Өтінішті жою мүмкін болмады.',
    loadError: 'Өтініштерді жүктеу мүмкін болмады',
    loadErrorMessage: 'Интернет байланысын тексеріп, қайталап көріңіз.',
    retry: 'Қайталау',
    status: 'Қаралуда',
    statusProgress: 'Жұмыс барысында',
    statusResolved: 'Шешілді',
    statusRejected: 'Қабылданбады',
    statusUnknown: 'Белгісіз',
    emptyTitle: 'Әзірге өтініштер жоқ',
    emptySubtitle: 'Қаладағы мәселе туралы хабарлаңыз, ол осы жерде пайда болады',
    createReport: 'Өтініш жасау',
  },
  en: {
    title: 'My reports',
    subtitle: 'History of your reported issues',
    deleteTitle: 'Delete report?',
    deleteMessage: 'The report will be removed from the list and the map.',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteLabel: 'Delete report',
    error: 'Error',
    deleteError: 'Unable to delete the report.',
    loadError: 'Unable to load reports',
    loadErrorMessage: 'Check your internet connection and try again.',
    retry: 'Retry',
    status: 'Under review',
    statusProgress: 'In progress',
    statusResolved: 'Resolved',
    statusRejected: 'Rejected',
    statusUnknown: 'Unknown',
    emptyTitle: 'No reports yet',
    emptySubtitle: 'Report an issue in the city and it will appear here',
    createReport: 'Create report',
  },
};

type Language = 'ru' | 'kk' | 'en';

function formatReportDate(
  date: string,
  language: Language
): string {
  const parts = date.split('.');

  if (parts.length !== 3) {
    return date;
  }

  const [day, month, year] = parts;

  const parsedDate = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getFullYear() !== Number(year) ||
    parsedDate.getMonth() !== Number(month) - 1 ||
    parsedDate.getDate() !== Number(day)
  ) {
    return date;
  }

  const locales = {
    ru: 'ru-RU',
    kk: 'kk-KZ',
    en: 'en-GB',
  };

  const formatted = parsedDate.toLocaleDateString(
    locales[language],
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );

  if (language === 'ru') {
    return formatted.replace(/\s*г\.?$/, '') + ' года';
  }

  return formatted;
}

const categoryColors: Record<string, string> = {
  trash: '#00A8A8',
  roads: '#2563EB',
  lights: '#38BDF8',
  stops: '#0284C7',
  playgrounds: '#6366F1',
  other: '#0D9488',
};

function getStatusAppearance(
  status: string,
  language: Language,
  isDark: boolean
) {
  const t = translations[language];

  switch (status) {
    case 'new':
    case 'pending':
      return {
        label: t.status,
        backgroundColor: isDark
          ? '#3B301A'
          : '#FFF7E7',
        dotColor: isDark
          ? '#FBBF24'
          : '#F59E0B',
        textColor: isDark
          ? '#FBBF24'
          : '#B7791F',
      };

    case 'progress':
      return {
        label: t.statusProgress,
        backgroundColor: isDark
          ? '#192F48'
          : '#EAF3FF',
        dotColor: isDark
          ? '#60A5FA'
          : '#2563EB',
        textColor: isDark
          ? '#93C5FD'
          : '#1D4ED8',
      };

    case 'resolved':
      return {
        label: t.statusResolved,
        backgroundColor: isDark
          ? '#193A2B'
          : '#EAF8EF',
        dotColor: isDark
          ? '#4ADE80'
          : '#16A34A',
        textColor: isDark
          ? '#86EFAC'
          : '#15803D',
      };

    case 'rejected':
      return {
        label: t.statusRejected,
        backgroundColor: isDark
          ? '#3B2025'
          : '#FFF1F2',
        dotColor: isDark
          ? '#F87171'
          : '#DC2626',
        textColor: isDark
          ? '#FCA5A5'
          : '#B91C1C',
      };

    default:
      return {
        label: t.statusUnknown,
        backgroundColor: isDark
          ? '#303030'
          : '#F1F5F9',
        dotColor: '#94A3B8',
        textColor: isDark
          ? '#CBD5E1'
          : '#64748B',
      };
  }
}

export default function MyReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { colors, language, isDark } = useSettings();
  const { alert } = useQalaAlert();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  const deletingIdsRef = useRef(new Set<string>());
  const deletedIdsRef = useRef(new Set<string>());
  const focusedRef = useRef(false);
  const focusVersionRef = useRef(0);

  const refreshReportsRef = useRef<
    (() => void) | null
  >(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let requestRunning = false;
      let refreshPending = false;

      let refreshTimeout:
        | ReturnType<typeof setTimeout>
        | undefined;

      const focusVersion = ++focusVersionRef.current;

      focusedRef.current = true;

      const loadReports = async () => {
        if (!active) return;

        if (requestRunning) {
          refreshPending = true;
          return;
        }

        requestRunning = true;

        try {
          const saved = await getSavedReports();

          if (!active) return;

          const filtered = saved.filter(
            (report) =>
              !deletedIdsRef.current.has(report.id)
          );

          const sorted = [...filtered].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          );

          setReports(sorted);
          setLoadError(false);
        } catch (error) {
          if (!active) return;

          console.error(
            'Ошибка загрузки обращений:',
            error
          );

          setLoadError(true);
        } finally {
          requestRunning = false;

          if (active) {
            setLoading(false);

            if (refreshPending) {
              refreshPending = false;
              void loadReports();
            } else {
              setRefreshing(false);
            }
          }
        }
      };

      const scheduleRefresh = () => {
        if (!active) return;

        if (refreshTimeout !== undefined) {
          clearTimeout(refreshTimeout);
        }

        refreshTimeout = setTimeout(() => {
          refreshTimeout = undefined;

          if (active) {
            void loadReports();
          }
        }, REALTIME_DEBOUNCE);
      };

      refreshReportsRef.current = () => {
        void loadReports();
      };

      const channel = supabase
        .channel(
          `qalafix-my-reports-${Date.now()}-${focusVersion}`
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'reports',
          },
          () => {
            scheduleRefresh();
          }
        )
        .subscribe((status) => {
          if (!active) return;

          if (status === 'SUBSCRIBED') {
            scheduleRefresh();
          }

          if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT'
          ) {
            console.warn(
              'Ошибка подключения Realtime:',
              status
            );
          }
        });

      void loadReports();

      const refreshInterval = setInterval(() => {
        if (AppState.currentState === 'active') {
          void loadReports();
        }
      }, REFRESH_INTERVAL);

      const appStateSubscription =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              void loadReports();
            }
          }
        );

      return () => {
        active = false;
        refreshPending = false;

        focusedRef.current = false;
        refreshReportsRef.current = null;

        if (refreshTimeout !== undefined) {
          clearTimeout(refreshTimeout);
        }

        clearInterval(refreshInterval);

        appStateSubscription.remove();

        void supabase.removeChannel(channel);
      };
    }, [])
  );

  const handleRefresh = () => {
    if (!refreshReportsRef.current) return;

    setRefreshing(true);
    refreshReportsRef.current();
  };

  const retryLoadReports = () => {
    if (!refreshReportsRef.current) return;

    setLoadError(false);

    if (reports.length === 0) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    refreshReportsRef.current();
  };

  const openReport = (id: string) => {
    if (deletingIdsRef.current.has(id)) {
      return;
    }

    router.push({
      pathname: '/screens/ReportDetailScreen',
      params: { id },
    });
  };

  const confirmDelete = (report: SavedReport) => {
    if (deletingIdsRef.current.has(report.id)) {
      return;
    }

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
            if (
              deletingIdsRef.current.has(report.id) ||
              deletedIdsRef.current.has(report.id)
            ) {
              return;
            }

            deletingIdsRef.current.add(report.id);

            setDeletingIds(
              Array.from(deletingIdsRef.current)
            );

            try {
              await deleteSavedReport(report.id);

              deletedIdsRef.current.add(report.id);

              setReports((current) =>
                current.filter(
                  (item) => item.id !== report.id
                )
              );

              refreshReportsRef.current?.();
            } catch (error) {
              console.error(
                'Ошибка удаления обращения:',
                error
              );

              if (focusedRef.current) {
                alert(
                  t.error,
                  t.deleteError,
                  undefined,
                  {
                    type: 'error',
                  }
                );
              }

              refreshReportsRef.current?.();
            } finally {
              deletingIdsRef.current.delete(report.id);

              setDeletingIds(
                Array.from(deletingIdsRef.current)
              );
            }
          },
        },
      ],
      {
        type: 'delete',
        cancelable: true,
      }
    );
  };

  const renderReport = ({
    item,
  }: {
    item: SavedReport;
  }) => {
    const statusAppearance = getStatusAppearance(
      item.status,
      language,
      isDark
    );

    const isDeleting = deletingIds.includes(item.id);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          isDeleting && styles.deletingCard,
        ]}
        activeOpacity={0.85}
        disabled={isDeleting}
        onPress={() => openReport(item.id)}
      >
        <View style={styles.cardRow}>
          {item.photoUri ? (
            <Image
              source={{ uri: item.photoUri }}
              style={styles.reportImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons
                name="image-outline"
                size={27}
                color={
                  isDark
                    ? colors.textGray
                    : '#94A3B8'
                }
              />
            </View>
          )}

          <View style={styles.cardContent}>
            <View style={styles.categoryRow}>
              <View
                style={[
                  styles.categoryDot,
                  {
                    backgroundColor:
                      categoryColors[item.category] ||
                      colors.primary,
                  },
                ]}
              />

              <Text
                style={styles.cardTitle}
                numberOfLines={1}
              >
                {localizeCategoryTitle(
                  item.title,
                  language
                )}
              </Text>
            </View>

            <Text
              style={styles.cardDescription}
              numberOfLines={2}
            >
              {item.description}
            </Text>

            <View style={styles.addressRow}>
              <Ionicons
                name="location-outline"
                size={13}
                color={
                  isDark
                    ? colors.textGray
                    : '#94A3B8'
                }
              />

              <Text
                style={styles.cardAddress}
                numberOfLines={1}
              >
                {item.address}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.dateRow}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={
                isDark
                  ? colors.textGray
                  : '#94A3B8'
              }
            />

            <Text style={styles.cardDate}>
              {formatReportDate(item.date, language)}
            </Text>
          </View>

          <View style={styles.footerActions}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    statusAppearance.backgroundColor,
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      statusAppearance.dotColor,
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  {
                    color: statusAppearance.textColor,
                  },
                ]}
              >
                {statusAppearance.label}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.deleteButton}
              disabled={isDeleting}
              onPress={(event) => {
                event.stopPropagation();
                confirmDelete(item);
              }}
              accessibilityRole="button"
              accessibilityLabel={t.deleteLabel}
            >
              {isDeleting ? (
                <ActivityIndicator
                  size="small"
                  color={colors.error}
                />
              ) : (
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={
                    isDark
                      ? colors.error
                      : '#E5484D'
                  }
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderErrorState = () => (
    <View style={styles.emptyState}>
      <View style={styles.errorIcon}>
        <Ionicons
          name="cloud-offline-outline"
          size={38}
          color={colors.error}
        />
      </View>

      <Text style={styles.emptyTitle}>
        {t.loadError}
      </Text>

      <Text style={styles.emptySubtitle}>
        {t.loadErrorMessage}
      </Text>

      <TouchableOpacity
        style={styles.emptyButton}
        onPress={retryLoadReports}
        activeOpacity={0.85}
      >
        <Ionicons
          name="refresh-outline"
          size={19}
          color={colors.onPrimary}
        />

        <Text style={styles.emptyButtonText}>
          {t.retry}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => {
    if (loadError) {
      return renderErrorState();
    }

    return (
      <View style={styles.emptyState}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name="document-text-outline"
            size={38}
            color={colors.primary}
          />
        </View>

        <Text style={styles.emptyTitle}>
          {t.emptyTitle}
        </Text>

        <Text style={styles.emptySubtitle}>
          {t.emptySubtitle}
        </Text>

        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() =>
            router.push('/screens/CreateReportScreen')
          }
        >
          <Ionicons
            name="add"
            size={19}
            color={colors.onPrimary}
          />

          <Text style={styles.emptyButtonText}>
            {t.createReport}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderErrorBanner = () => {
    if (!loadError || reports.length === 0) {
      return null;
    }

    return (
      <TouchableOpacity
        style={styles.errorBanner}
        onPress={retryLoadReports}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={t.retry}
      >
        <Ionicons
          name="alert-circle-outline"
          size={20}
          color={colors.error}
        />

        <Text style={styles.errorBannerText}>
          {t.loadError}
        </Text>

        <Ionicons
          name="refresh-outline"
          size={19}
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
          { paddingTop: insets.top + 15 },
        ]}
      >
        <Text style={styles.headerTitle}>
          {t.title}
        </Text>

        <Text style={styles.headerSubtitle}>
          {t.subtitle}
        </Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />
        </View>
      ) : (
        <FlatList
          data={reports}
          extraData={{
            language,
            deletingIds,
            isDark,
          }}
          keyExtractor={(item) => item.id}
          renderItem={renderReport}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingBottom: insets.bottom + 100,
              flexGrow: 1,
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
              progressBackgroundColor={colors.white}
            />
          }
          ListHeaderComponent={renderErrorBanner() ?? undefined}
          ListEmptyComponent={renderEmptyState()}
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
      backgroundColor: isDark
        ? colors.background
        : '#F6F8FA',
    },

    header: {
      backgroundColor: colors.white,
      paddingHorizontal: 20,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: isDark
        ? colors.border
        : '#E9EEF2',
    },

    headerTitle: {
      fontSize: 25,
      fontWeight: '800',
      color: colors.textDark,
      letterSpacing: -0.6,
    },

    headerSubtitle: {
      fontSize: 13,
      color: colors.textGray,
      marginTop: 5,
    },

    listContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
      gap: 13,
    },

    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    card: {
      backgroundColor: colors.white,
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: isDark
        ? colors.border
        : '#EEF1F4',

      ...Platform.select({
        android: {
          elevation: 2,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.04,
          shadowRadius: 10,
          shadowOffset: {
            width: 0,
            height: 3,
          },
        },
      }),
    },

    deletingCard: {
      opacity: 0.6,
    },

    cardRow: {
      flexDirection: 'row',
      gap: 12,
    },

    reportImage: {
      width: 84,
      height: 84,
      borderRadius: 12,
      backgroundColor: isDark
        ? colors.border
        : '#E2E8F0',
    },

    imagePlaceholder: {
      width: 84,
      height: 84,
      borderRadius: 12,
      backgroundColor: isDark
        ? colors.background
        : '#F1F5F9',
      alignItems: 'center',
      justifyContent: 'center',
    },

    cardContent: {
      flex: 1,
      justifyContent: 'center',
      gap: 7,
    },

    categoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },

    categoryDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },

    cardTitle: {
      flex: 1,
      fontSize: 15,
      fontWeight: '700',
      color: colors.textDark,
    },

    cardDescription: {
      fontSize: 12,
      color: isDark
        ? colors.textGray
        : '#64748B',
      lineHeight: 18,
    },

    addressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },

    cardAddress: {
      flex: 1,
      fontSize: 11,
      color: isDark
        ? colors.textGray
        : '#94A3B8',
    },

    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      borderTopWidth: 1,
      borderTopColor: isDark
        ? colors.border
        : '#F1F5F9',
      marginTop: 13,
      paddingTop: 12,
    },

    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      flexShrink: 1,
    },

    cardDate: {
      fontSize: 11,
      color: isDark
        ? colors.textGray
        : '#94A3B8',
      flexShrink: 1,
    },

    footerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },

    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: isDark
        ? '#3B301A'
        : '#FFF7E7',
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 9,
    },

    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: isDark
        ? '#FBBF24'
        : '#F59E0B',
    },

    statusText: {
      fontSize: 10,
      color: isDark
        ? '#FBBF24'
        : '#B7791F',
      fontWeight: '700',
    },

    deleteButton: {
      width: 32,
      height: 32,
      borderRadius: 9,
      backgroundColor: isDark
        ? '#3B2025'
        : '#FFF1F2',
      alignItems: 'center',
      justifyContent: 'center',
    },

    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 25,
      paddingBottom: 60,
    },

    emptyIcon: {
      width: 86,
      height: 86,
      borderRadius: 28,
      backgroundColor: colors.primary + '12',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },

    errorIcon: {
      width: 86,
      height: 86,
      borderRadius: 28,
      backgroundColor: colors.error + '12',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },

    emptyTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.textDark,
      marginBottom: 8,
      textAlign: 'center',
    },

    emptySubtitle: {
      fontSize: 13,
      color: colors.textGray,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 22,
    },

    emptyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      backgroundColor: colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 13,
      borderRadius: 13,
    },

    emptyButtonText: {
      color: colors.onPrimary,
      fontSize: 14,
      fontWeight: '700',
    },

    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      backgroundColor: isDark
        ? '#3B2025'
        : '#FFF1F2',
      borderRadius: 13,
      paddingHorizontal: 13,
      paddingVertical: 12,
    },

    errorBannerText: {
      flex: 1,
      fontSize: 12,
      fontWeight: '600',
      color: colors.error,
    },
  });
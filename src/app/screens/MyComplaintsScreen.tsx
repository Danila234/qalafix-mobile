import { useAuth } from '@/context/AuthContext';
import {
    deleteReportComplaint,
    getMyComplaints,
    type ReportComplaint,
} from '@/services/reportComplaintStorage';
import { useSettings } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    AppState,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    title: 'Мои жалобы',
    subtitle: 'История и результаты рассмотрения',
    empty: 'Жалоб пока нет',
    emptyText: 'Здесь будут отображаться отправленные вами жалобы.',
    error: 'Не удалось загрузить жалобы.',
    retry: 'Повторить',
    created: 'Отправлено',
    reviewed: 'Рассмотрено',
    open: 'Открыть обращение',
    remove: 'Удалить жалобу',
    removeTitle: 'Удалить жалобу?',
    removeMessage: 'Жалоба будет удалена без возможности восстановления.',
    cancel: 'Отмена',
    confirm: 'Удалить',
    removeError: 'Не удалось удалить жалобу.',
    statuses: {
      new: 'На рассмотрении',
      in_review: 'Проверяется',
      accepted: 'Принята',
      rejected: 'Отклонена',
    },
    reasons: {
      spam: 'Спам',
      false_information: 'Ложная информация',
      offensive: 'Оскорбительное содержание',
      inappropriate_photo: 'Недопустимая фотография',
      duplicate: 'Дубликат обращения',
      privacy: 'Нарушение конфиденциальности',
      other: 'Другая причина',
    },
  },
  kk: {
    title: 'Менің шағымдарым',
    subtitle: 'Қарау тарихы мен нәтижелері',
    empty: 'Әзірге шағымдар жоқ',
    emptyText: 'Жіберілген шағымдарыңыз осында көрсетіледі.',
    error: 'Шағымдарды жүктеу мүмкін болмады.',
    retry: 'Қайталау',
    created: 'Жіберілді',
    reviewed: 'Қаралды',
    open: 'Өтінішті ашу',
    remove: 'Шағымды жою',
    removeTitle: 'Шағымды жою керек пе?',
    removeMessage: 'Шағым біржола жойылады.',
    cancel: 'Бас тарту',
    confirm: 'Жою',
    removeError: 'Шағымды жою мүмкін болмады.',
    statuses: {
      new: 'Қаралуда',
      in_review: 'Тексерілуде',
      accepted: 'Қабылданды',
      rejected: 'Қабылданбады',
    },
    reasons: {
      spam: 'Спам',
      false_information: 'Жалған ақпарат',
      offensive: 'Қорлайтын мазмұн',
      inappropriate_photo: 'Жарамсыз фотосурет',
      duplicate: 'Қайталанған өтініш',
      privacy: 'Құпиялылықты бұзу',
      other: 'Басқа себеп',
    },
  },
  en: {
    title: 'My complaints',
    subtitle: 'Review history and results',
    empty: 'No complaints yet',
    emptyText: 'Your submitted complaints will appear here.',
    error: 'Unable to load complaints.',
    retry: 'Retry',
    created: 'Submitted',
    reviewed: 'Reviewed',
    open: 'Open report',
    remove: 'Delete complaint',
    removeTitle: 'Delete complaint?',
    removeMessage: 'This complaint will be permanently deleted.',
    cancel: 'Cancel',
    confirm: 'Delete',
    removeError: 'Unable to delete complaint.',
    statuses: {
      new: 'Pending review',
      in_review: 'Under review',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
    reasons: {
      spam: 'Spam',
      false_information: 'False information',
      offensive: 'Offensive content',
      inappropriate_photo: 'Inappropriate photo',
      duplicate: 'Duplicate report',
      privacy: 'Privacy violation',
      other: 'Other reason',
    },
  },
};

export default function MyComplaintsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { user } = useAuth();
  const { colors, language } = useSettings();

  const t = translations[language];
  const userId = user?.id;

  const [snapshot, setSnapshot] = useState<{
    userId: string;
    items: ReportComplaint[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleting = useRef(false);
  const revision = useRef(0);

  const complaints =
    snapshot?.userId === userId
      ? snapshot?.items ?? []
      : [];

  useFocusEffect(
    useCallback(() => {
      if (!userId) {
        setSnapshot(null);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      let active = true;
      let running = false;

      const load = async () => {
        if (!active || running) return;

        running = true;
        const requestRevision = revision.current;

        try {
          const items = await getMyComplaints();

          if (active && requestRevision === revision.current) {
            setSnapshot({
              userId,
              items,
            });

            setError(false);
          }
        } catch (error) {
          if (active) {
            console.error(
              'Ошибка загрузки жалоб:',
              error
            );

            setError(true);
          }
        } finally {
          running = false;

          if (active) {
            setLoading(false);
            setRefreshing(false);
          }
        }
      };

      void load();

      const interval = setInterval(() => {
        if (AppState.currentState === 'active') {
          void load();
        }
      }, 60000);

      const subscription = AppState.addEventListener(
        'change',
        (state) => {
          if (state === 'active') {
            void load();
          }
        }
      );

      return () => {
        active = false;
        clearInterval(interval);
        subscription.remove();
      };
    }, [userId, refreshKey])
  );

  const statusColors = {
    new: colors.warning,
    in_review: colors.primary,
    accepted: colors.success,
    rejected: colors.error,
  };

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return date.toLocaleString(
      language === 'ru'
        ? 'ru-RU'
        : language === 'kk'
          ? 'kk-KZ'
          : 'en-GB',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    );
  };

  const refresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    setRefreshKey((value) => value + 1);
  };

  const removeComplaint = (item: ReportComplaint) => {
    if (!userId || deleting.current) return;

    Alert.alert(t.removeTitle, t.removeMessage, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.confirm,
        style: 'destructive',
        onPress: async () => {
          if (deleting.current) return;
          deleting.current = true;
          setDeletingId(item.id);

          try {
            await deleteReportComplaint(item.id);
            revision.current += 1;
            setSnapshot(current => current?.userId === userId
              ? { ...current, items: current.items.filter(row => row.id !== item.id) }
              : current);
            setRefreshKey(value => value + 1);
          } catch {
            Alert.alert(t.removeError);
          } finally {
            deleting.current = false;
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
        },
      ]}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            backgroundColor: colors.white,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[
            styles.backButton,
            {
              backgroundColor: colors.background,
            },
          ]}
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color={colors.textDark}
          />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text
            style={[
              styles.title,
              {
                color: colors.textDark,
              },
            ]}
          >
            {t.title}
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: colors.textGray,
              },
            ]}
          >
            {t.subtitle}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom: insets.bottom + 24,
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
              progressBackgroundColor={colors.white}
            />
          }
          ListHeaderComponent={
            error ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={refresh}
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.error + '12',
                  },
                ]}
              >
                <Ionicons
                  name="cloud-offline-outline"
                  size={23}
                  color={colors.error}
                />

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: colors.error,
                      fontSize: 14,
                    }}
                  >
                    {t.error}
                  </Text>

                  <Text
                    style={{
                      color: colors.error,
                      fontWeight: '600',
                      marginTop: 6,
                    }}
                  >
                    {t.retry}
                  </Text>
                </View>

                <Ionicons
                  name="refresh-outline"
                  size={21}
                  color={colors.error}
                />
              </TouchableOpacity>
            ) : undefined
          }
          ListEmptyComponent={
            !error ? (
              <View style={styles.empty}>
                <View
                  style={[
                    styles.emptyIcon,
                    {
                      backgroundColor:
                        colors.primary + '12',
                    },
                  ]}
                >
                  <Ionicons
                    name="flag-outline"
                    size={38}
                    color={colors.primary}
                  />
                </View>

                <Text
                  style={[
                    styles.emptyTitle,
                    {
                      color: colors.textDark,
                    },
                  ]}
                >
                  {t.empty}
                </Text>

                <Text
                  style={[
                    styles.emptyText,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {t.emptyText}
                </Text>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => {
            const statusColor =
              statusColors[item.status];

            return (
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.white,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.cardIcon,
                      {
                        backgroundColor:
                          colors.primary + '12',
                      },
                    ]}
                  >
                    <Ionicons
                      name="flag-outline"
                      size={23}
                      color={colors.primary}
                    />
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          statusColor + '18',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: statusColor,
                        },
                      ]}
                    />

                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: statusColor,
                        },
                      ]}
                    >
                      {t.statuses[item.status]}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.reason,
                    {
                      color: colors.textDark,
                    },
                  ]}
                >
                  {t.reasons[item.reason]}
                </Text>

                {!!item.details && (
                  <Text
                    style={[
                      styles.details,
                      {
                        color: colors.textGray,
                      },
                    ]}
                  >
                    {item.details}
                  </Text>
                )}

                <View style={styles.dateRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={15}
                    color={colors.textGray}
                  />

                  <Text
                    style={[
                      styles.dateText,
                      {
                        color: colors.textGray,
                      },
                    ]}
                  >
                    {t.created}: {formatDate(item.createdAt)}
                  </Text>
                </View>

                {!!item.reviewedAt && (
                  <View style={styles.dateRow}>
                    <Ionicons
                      name="checkmark-done-outline"
                      size={16}
                      color={colors.textGray}
                    />

                    <Text
                      style={[
                        styles.dateText,
                        {
                          color: colors.textGray,
                        },
                      ]}
                    >
                      {t.reviewed}: {formatDate(item.reviewedAt)}
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.divider,
                    {
                      backgroundColor: colors.border,
                    },
                  ]}
                />

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() =>
                    router.push({
                      pathname:
                        '/screens/ReportDetailScreen',
                      params: {
                        id: item.reportId,
                      },
                    })
                  }
                  style={[
                    styles.openButton,
                    {
                      backgroundColor:
                        colors.primary + '12',
                    },
                  ]}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={18}
                    color={colors.primary}
                  />

                  <Text
                    style={[
                      styles.openButtonText,
                      {
                        color: colors.primary,
                      },
                    ]}
                  >
                    {t.open}
                  </Text>

                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.primary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.75}
                  disabled={deletingId !== null}
                  onPress={() => removeComplaint(item)}
                  style={[
                    styles.openButton,
                    { backgroundColor: colors.error + '12', opacity: deletingId !== null ? 0.6 : 1 },
                  ]}
                >
                  {deletingId === item.id ? (
                    <ActivityIndicator size="small" color={colors.error} />
                  ) : (
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  )}
                  <Text style={[styles.openButtonText, { color: colors.error }]}>
                    {t.remove}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flexGrow: 1,
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reason: {
    fontSize: 17,
    fontWeight: '700',
  },
  details: {
    fontSize: 14,
    lineHeight: 21,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  dateText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  divider: {
    height: 1,
  },
  openButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  openButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 10,
    marginBottom: 12,
  },
});
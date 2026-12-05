import { localizeCategoryTitle } from '@/constants/categories';
import { useQalaAlert } from '@/context/AlertContext';
import {
  getAllReports,
  isReportAuthorDeleted,
  type SavedReport,
} from '@/services/reportStorage';
import { supabase } from '@/services/supabase';
import { useSettings, type ThemeColors } from '@/theme';
import {
  darkMapStyle,
  lightMapStyle,
} from '@/theme/mapStyles';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, {
  Marker,
  type Region,
} from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

const translations = {
  ru: {
    subtitle: 'Сделаем Алматы лучше',
    loading: 'Загрузка обращений...',
    reportsCount: 'Обращений на карте:',
    myLocation: 'Перейти к моему местоположению',
    closeCard: 'Закрыть карточку',
    details: 'Подробнее об обращении',
    helper: 'Нажмите на маркер, чтобы узнать о проблеме',
    createReport: 'Сообщить о проблеме',
    noLocationAccess: 'Нет доступа к геолокации',
    locationPermission: 'Разреши Expo Go доступ к местоположению в настройках телефона.',
    outsideAlmaty: 'Вы за пределами Алматы',
    outsideMessage: 'Карта QalaFix ограничена территорией Алматы.',
    locationError: 'Не удалось определить местоположение',
    locationErrorMessage: 'Проверь, включена ли геолокация на телефоне, и попробуй снова.',
    reportsError: 'Не удалось загрузить обращения',
    retry: 'Повторить загрузку',
  },
  kk: {
    subtitle: 'Алматыны бірге жақсартайық',
    loading: 'Өтініштер жүктелуде...',
    reportsCount: 'Картадағы өтініштер:',
    myLocation: 'Менің орналасқан жеріме өту',
    closeCard: 'Карточканы жабу',
    details: 'Өтініш туралы толығырақ',
    helper: 'Мәселе туралы білу үшін маркерді басыңыз',
    createReport: 'Мәселе туралы хабарлау',
    noLocationAccess: 'Геолокацияға рұқсат жоқ',
    locationPermission: 'Телефон баптауларында Expo Go қолданбасына орналасқан жерді анықтауға рұқсат беріңіз.',
    outsideAlmaty: 'Сіз Алматыдан тыс жердесіз',
    outsideMessage: 'QalaFix картасы Алматы аумағымен шектелген.',
    locationError: 'Орналасқан жерді анықтау мүмкін болмады',
    locationErrorMessage: 'Телефонда геолокация қосылғанын тексеріп, қайталап көріңіз.',
    reportsError: 'Өтініштерді жүктеу мүмкін болмады',
    retry: 'Қайта жүктеу',
  },
  en: {
    subtitle: "Let's make Almaty better",
    loading: 'Loading reports...',
    reportsCount: 'Reports on the map:',
    myLocation: 'Go to my location',
    closeCard: 'Close report card',
    details: 'View report details',
    helper: 'Tap a marker to learn about the issue',
    createReport: 'Report an issue',
    noLocationAccess: 'Location access denied',
    locationPermission: 'Allow Expo Go to access your location in your phone settings.',
    outsideAlmaty: 'You are outside Almaty',
    outsideMessage: 'The QalaFix map is limited to Almaty.',
    locationError: 'Unable to determine your location',
    locationErrorMessage: 'Check that location services are enabled on your phone and try again.',
    reportsError: 'Unable to load reports',
    retry: 'Retry loading',
  },
};

const ALMATY: Region = {
  latitude: 43.238949,
  longitude: 76.889709,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const ALMATY_BOUNDS = {
  northEast: {
    latitude: 43.42,
    longitude: 77.15,
  },
  southWest: {
    latitude: 43.08,
    longitude: 76.68,
  },
};

const MARKER_COLORS: Record<string, string> = {
  trash: '#0D9488',
  roads: '#2563EB',
  lights: '#38BDF8',
  stops: '#0284C7',
  playgrounds: '#06B6D4',
  other: '#0891B2',
};

const MARKER_STATUS_COLORS: Record<string, string> = {
  new: '#EAB308',
  progress: '#EAB308',
  resolved: '#22C55E',
  rejected: '#9CA3AF',
};

function ReportMarkerIcon({ report }: { report: SavedReport }) {
  const deleted = isReportAuthorDeleted(report);
  const fill = MARKER_COLORS[report.category] || '#0284C7';
  const stroke = deleted
    ? '#C62828'
    : MARKER_STATUS_COLORS[report.status] || '#EAB308';
  const dashed = !deleted && report.status === 'progress';
  const shape = 'M20 45 C16 38 3 27 3 19 A17 17 0 1 1 37 19 C37 27 24 38 20 45 Z';

  return (
    <View style={{ width: 40, height: 48 }} collapsable={false}>
      <Svg width={40} height={48} viewBox="0 0 40 48">
        <Path d={shape} fill={fill} stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
        <Path d={shape} fill="none" stroke={stroke} strokeWidth={3} strokeDasharray={dashed ? [5, 3] : undefined} strokeLinejoin="round" />
        <Circle cx={20} cy={19} r={5} fill="#FFFFFF" />
      </Svg>
    </View>
  );
}

const REFRESH_INTERVAL = 60000;
const REALTIME_DEBOUNCE = 500;

function isInsideAlmaty(
  latitude: number,
  longitude: number
): boolean {
  return (
    latitude >= ALMATY_BOUNDS.southWest.latitude &&
    latitude <= ALMATY_BOUNDS.northEast.latitude &&
    longitude >= ALMATY_BOUNDS.southWest.longitude &&
    longitude <= ALMATY_BOUNDS.northEast.longitude
  );
}

function clamp(
  value: number,
  min: number,
  max: number
) {
  return Math.max(min, Math.min(max, value));
}

function clampRegion(region: Region): Region {
  const maxLatitudeDelta =
    ALMATY_BOUNDS.northEast.latitude -
    ALMATY_BOUNDS.southWest.latitude;

  const maxLongitudeDelta =
    ALMATY_BOUNDS.northEast.longitude -
    ALMATY_BOUNDS.southWest.longitude;

  const latitudeDelta = Math.min(
    Math.max(region.latitudeDelta, 0.0001),
    maxLatitudeDelta
  );

  const longitudeDelta = Math.min(
    Math.max(region.longitudeDelta, 0.0001),
    maxLongitudeDelta
  );

  const halfLat = latitudeDelta / 2;
  const halfLng = longitudeDelta / 2;

  return {
    latitude: clamp(
      region.latitude,
      ALMATY_BOUNDS.southWest.latitude + halfLat,
      ALMATY_BOUNDS.northEast.latitude - halfLat
    ),
    longitude: clamp(
      region.longitude,
      ALMATY_BOUNDS.southWest.longitude + halfLng,
      ALMATY_BOUNDS.northEast.longitude - halfLng
    ),
    latitudeDelta,
    longitudeDelta,
  };
}

function formatDate(
  date: string,
  language: 'ru' | 'kk' | 'en'
): string {
  const match =
    /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(date);

  if (!match) return date;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const parsed = new Date(
    year,
    month - 1,
    day
  );

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return date;
  }

  const locales = {
    ru: 'ru-RU',
    kk: 'kk-KZ',
    en: 'en-GB',
  };

  return parsed.toLocaleDateString(
    locales[language],
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { colors, language, isDark } =
    useSettings();

  const { alert } = useQalaAlert();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const mapRef = useRef<MapView>(null);
  const correctingRegion = useRef(false);

  const refreshReportsRef =
    useRef<(() => void) | null>(null);

  const subscriptionVersion = useRef(0);

  const [reports, setReports] =
    useState<SavedReport[]>([]);

  const [selectedReport, setSelectedReport] =
    useState<SavedReport | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState(false);

  const [locating, setLocating] =
    useState(false);

  const [locationAllowed, setLocationAllowed] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let requestRunning = false;
      let refreshPending = false;

      let refreshTimeout:
        | ReturnType<typeof setTimeout>
        | undefined;

      const loadReports = async () => {
        if (!active) return;

        if (requestRunning) {
          refreshPending = true;
          return;
        }

        requestRunning = true;

        try {
          const saved = await getAllReports();

          if (!active) return;

          setReports(saved);
          setLoadError(false);

          setSelectedReport((previous) => {
            if (!previous) return null;

            return (
              saved.find(
                (report) =>
                  report.id === previous.id
              ) ?? null
            );
          });
        } catch (error) {
          if (!active) return;

          setLoadError(true);

          console.error(
            'Ошибка загрузки общих обращений:',
            error
          );
        } finally {
          requestRunning = false;

          if (active) {
            setLoading(false);

            if (refreshPending) {
              refreshPending = false;
              void loadReports();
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

      const channelVersion =
        ++subscriptionVersion.current;

      const channel = supabase
        .channel(
          `qalafix-map-reports-${Date.now()}-${channelVersion}`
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

  const retryLoadReports = () => {
    setLoading(true);
    setLoadError(false);

    refreshReportsRef.current?.();
  };

  const mapReports = useMemo(
    () =>
      reports.filter(
        (report) =>
          typeof report.latitude === 'number' &&
          typeof report.longitude === 'number' &&
          Number.isFinite(report.latitude) &&
          Number.isFinite(report.longitude) &&
          isInsideAlmaty(
            report.latitude,
            report.longitude
          )
      ),
    [reports]
  );

  const handleRegionChangeComplete = (
    region: Region
  ) => {
    if (correctingRegion.current) {
      correctingRegion.current = false;
      return;
    }

    const corrected = clampRegion(region);

    const needsCorrection =
      Math.abs(
        corrected.latitude - region.latitude
      ) > 0.00001 ||
      Math.abs(
        corrected.longitude - region.longitude
      ) > 0.00001 ||
      Math.abs(
        corrected.latitudeDelta -
          region.latitudeDelta
      ) > 0.00001 ||
      Math.abs(
        corrected.longitudeDelta -
          region.longitudeDelta
      ) > 0.00001;

    if (needsCorrection) {
      correctingRegion.current = true;

      mapRef.current?.animateToRegion(
        corrected,
        250
      );
    }
  };

  const openReport = (id: string) => {
    router.push({
      pathname: '/screens/ReportDetailScreen',
      params: { id },
    });
  };

  const openCreateReport = () => {
    router.push('/screens/CreateReportScreen');
  };

  const goToMyLocation = async () => {
    if (locating) return;

    setLocating(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        alert(
          t.noLocationAccess,
          t.locationPermission,
          undefined,
          {
            type: 'warning',
          }
        );

        return;
      }

      setLocationAllowed(true);

      const position =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const latitude =
        position.coords.latitude;

      const longitude =
        position.coords.longitude;

      if (!isInsideAlmaty(latitude, longitude)) {
        alert(
          t.outsideAlmaty,
          t.outsideMessage,
          undefined,
          {
            type: 'warning',
          }
        );

        return;
      }

      setSelectedReport(null);

      mapRef.current?.animateToRegion(
        clampRegion({
          latitude,
          longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        }),
        700
      );
    } catch (error) {
      console.error(
        'Ошибка геолокации:',
        error
      );

      alert(
        t.locationError,
        t.locationErrorMessage,
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      setLocating(false);
    }
  };

  const selectMarker = (report: SavedReport) => {
    setSelectedReport(report);
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={ALMATY}
        onMapReady={() => {
          mapRef.current?.setMapBoundaries(
            ALMATY_BOUNDS.northEast,
            ALMATY_BOUNDS.southWest
          );
        }}
        onRegionChangeComplete={
          handleRegionChangeComplete
        }
        minZoomLevel={10}
        maxZoomLevel={20}
        mapType="standard"
        userInterfaceStyle="light"
        customMapStyle={
          isDark ? darkMapStyle : lightMapStyle
        }
        showsUserLocation={locationAllowed}
        showsMyLocationButton={false}
        showsCompass={false}
        showsScale={false}
        showsTraffic={false}
        toolbarEnabled={false}
        onPanDrag={() => setSelectedReport(null)}
      >
        {mapReports.map((report) => (
          <Marker
            key={`${report.id}:${report.category}:${report.status}:${isReportAuthorDeleted(report)}`}
            coordinate={{
              latitude: report.latitude!,
              longitude: report.longitude!,
            }}
            anchor={{ x: 0.5, y: 0.94 }}
            onPress={() => selectMarker(report)}
          >
            <ReportMarkerIcon report={report} />
          </Marker>
        ))}
      </MapView>

      <View
        pointerEvents="box-none"
        style={[
          styles.topArea,
          { top: insets.top + 10 },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.logoIcon}>
            <Ionicons
              name="business-outline"
              size={21}
              color={colors.primary}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.logo}>
              QalaFix
            </Text>

            <Text style={styles.subtitle}>
              {t.subtitle}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.recenterButton}
            onPress={goToMyLocation}
            disabled={locating}
            accessibilityRole="button"
            accessibilityLabel={t.myLocation}
          >
            {locating ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />
            ) : (
              <Ionicons
                name="locate-outline"
                size={21}
                color={colors.primary}
              />
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.countBadge}>
          <View style={styles.countDot} />

          <Text style={styles.countText}>
            {loading
              ? t.loading
              : `${t.reportsCount} ${mapReports.length}`}
          </Text>
        </View>

        {loadError && !loading && (
          <TouchableOpacity
            style={styles.errorBadge}
            onPress={retryLoadReports}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t.retry}
          >
            <Ionicons
              name="alert-circle-outline"
              size={17}
              color={colors.error}
            />

            <Text style={styles.errorText}>
              {t.reportsError}
            </Text>

            <Ionicons
              name="refresh-outline"
              size={17}
              color={colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator
            color={colors.primary}
            size="small"
          />
        </View>
      )}

      {selectedReport && (
        <View style={styles.previewCard}>
          <View style={styles.previewTop}>
            <View
              style={[
                styles.previewColorLine,
                {
                  backgroundColor:
                    MARKER_COLORS[
                      selectedReport.category
                    ] || '#0284C7',
                },
              ]}
            />

            <Text
              style={styles.previewCategory}
              numberOfLines={1}
            >
              {localizeCategoryTitle(
                selectedReport.title,
                language
              )}
            </Text>

            <TouchableOpacity
              onPress={() => setSelectedReport(null)}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel={t.closeCard}
            >
              <Ionicons
                name="close"
                size={18}
                color={
                  isDark
                    ? colors.textGray
                    : '#64748B'
                }
              />
            </TouchableOpacity>
          </View>

          <View style={styles.previewBody}>
            {selectedReport.photoUri ? (
              <Image
                source={{
                  uri: selectedReport.photoUri,
                }}
                style={styles.previewImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.previewPlaceholder}>
                <Ionicons
                  name="image-outline"
                  size={21}
                  color={
                    isDark
                      ? colors.textGray
                      : '#94A3B8'
                  }
                />
              </View>
            )}

            <View style={styles.previewContent}>
              <Text
                style={styles.previewDescription}
                numberOfLines={2}
              >
                {selectedReport.description}
              </Text>

              <View style={styles.previewAddressRow}>
                <Ionicons
                  name="location-outline"
                  size={13}
                  color={
                    isDark
                      ? colors.textGray
                      : '#64748B'
                  }
                />

                <Text
                  style={styles.previewAddress}
                  numberOfLines={1}
                >
                  {selectedReport.address}
                </Text>
              </View>

              <Text style={styles.previewDate}>
                {formatDate(
                  selectedReport.date,
                  language
                )}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.detailsLink}
            onPress={() =>
              openReport(selectedReport.id)
            }
          >
            <Text style={styles.detailsText}>
              {t.details}
            </Text>

            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>
      )}

      <View
        pointerEvents="box-none"
        style={styles.bottomArea}
      >
        {!selectedReport && (
          <View style={styles.helperBadge}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.primary}
            />

            <Text style={styles.helperText}>
              {t.helper}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.createButton}
          onPress={openCreateReport}
          activeOpacity={0.85}
        >
          <Ionicons
            name="add-circle-outline"
            size={23}
            color={colors.onPrimary}
          />

          <Text style={styles.createButtonText}>
            {t.createReport}
          </Text>
        </TouchableOpacity>
      </View>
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
        : '#E9EEF2',
    },

    topArea: {
      position: 'absolute',
      left: 16,
      right: 16,
      alignItems: 'flex-start',
    },

    header: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      padding: 11,
      borderRadius: 17,

      ...Platform.select({
        android: {
          elevation: 4,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.1,
          shadowRadius: 10,
          shadowOffset: {
            width: 0,
            height: 3,
          },
        },
      }),
    },

    logoIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.primary + '12',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },

    headerText: {
      flex: 1,
    },

    logo: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.textDark,
    },

    subtitle: {
      fontSize: 11,
      color: colors.textGray,
      marginTop: 2,
    },

    recenterButton: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: isDark
        ? colors.background
        : '#F0F6F9',
      alignItems: 'center',
      justifyContent: 'center',
    },

    countBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 10,
      backgroundColor: colors.white,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },

    countDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#06B6D4',
    },

    countText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textDark,
    },

    errorBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 8,
      backgroundColor: colors.white,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 9,
      maxWidth: '100%',
    },

    errorText: {
      flexShrink: 1,
      fontSize: 12,
      fontWeight: '500',
      color: colors.error,
    },

    loader: {
      position: 'absolute',
      top: '45%',
      alignSelf: 'center',
      backgroundColor: colors.white,
      padding: 13,
      borderRadius: 14,
    },

    bottomArea: {
      position: 'absolute',
      bottom: 12,
      left: 16,
      right: 16,
      alignItems: 'center',
      gap: 9,
    },

    helperBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      maxWidth: '100%',
      paddingHorizontal: 12,
      paddingVertical: 9,
      backgroundColor: colors.white,
      borderRadius: 20,

      ...Platform.select({
        android: {
          elevation: 2,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.06,
          shadowRadius: 6,
          shadowOffset: {
            width: 0,
            height: 2,
          },
        },
      }),
    },

    helperText: {
      flexShrink: 1,
      fontSize: 11,
      color: colors.textDark,
      fontWeight: '500',
    },

    createButton: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      paddingVertical: 15,
      backgroundColor: colors.primary,
      borderRadius: 16,

      ...Platform.select({
        android: {
          elevation: 5,
        },
        ios: {
          shadowColor: colors.primary,
          shadowOpacity: 0.2,
          shadowRadius: 10,
          shadowOffset: {
            width: 0,
            height: 4,
          },
        },
      }),
    },

    createButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.onPrimary,
    },

    previewCard: {
      position: 'absolute',
      bottom: 96,
      left: 16,
      right: 16,
      backgroundColor: colors.white,
      borderRadius: 17,
      padding: 13,

      ...Platform.select({
        android: {
          elevation: 7,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.14,
          shadowRadius: 14,
          shadowOffset: {
            width: 0,
            height: 4,
          },
        },
      }),
    },

    previewTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 10,
    },

    previewColorLine: {
      width: 5,
      height: 17,
      borderRadius: 4,
    },

    previewCategory: {
      flex: 1,
      fontSize: 14,
      fontWeight: '700',
      color: colors.textDark,
    },

    closeButton: {
      width: 25,
      height: 25,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark
        ? colors.background
        : '#F1F5F9',
    },

    previewBody: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },

    previewImage: {
      width: 62,
      height: 62,
      borderRadius: 10,
      backgroundColor: isDark
        ? colors.border
        : '#E2E8F0',
    },

    previewPlaceholder: {
      width: 62,
      height: 62,
      borderRadius: 10,
      backgroundColor: isDark
        ? colors.background
        : '#F1F5F9',
      alignItems: 'center',
      justifyContent: 'center',
    },

    previewContent: {
      flex: 1,
      gap: 5,
    },

    previewDescription: {
      fontSize: 12,
      lineHeight: 17,
      color: isDark
        ? colors.textDark
        : '#334155',
    },

    previewAddressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },

    previewAddress: {
      flex: 1,
      fontSize: 11,
      color: isDark
        ? colors.textGray
        : '#64748B',
    },

    previewDate: {
      fontSize: 10,
      color: isDark
        ? colors.textGray
        : '#94A3B8',
    },

    detailsLink: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      marginTop: 11,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.primary + '10',
    },

    detailsText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },
  });
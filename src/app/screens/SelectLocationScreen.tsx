import { useQalaAlert } from '@/context/AlertContext';
import { useSettings, type ThemeColors } from '@/theme';
import {
  darkMapStyle,
  lightMapStyle,
} from '@/theme/mapStyles';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, {
  Marker,
  type MapPressEvent,
  type Region,
} from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    back: 'Назад',
    title: 'Выберите точку',
    subtitle: 'Укажите место проблемы на карте',
    myLocation: 'Перейти к моему местоположению',
    hint: 'Нажмите на карту, чтобы выбрать место',
    selectedLocation: 'Выбранное местоположение',
    addressLoading: 'Определяем адрес...',
    addressNotFound: 'Адрес не найден',
    addressError: 'Не удалось определить адрес',
    addressUndefined: 'Адрес не определён',
    noPoint: 'Точка ещё не выбрана',
    confirm: 'Подтвердить местоположение',
    outsidePoint: 'Точка за пределами Алматы',
    outsidePointMessage: 'Выбрать место проблемы можно только в пределах Алматы.',
    noLocationAccess: 'Нет доступа к геолокации',
    locationPermission: 'Разреши Expo Go доступ к местоположению.',
    outsideAlmaty: 'Вы за пределами Алматы',
    outsideAlmatyMessage: 'Для обращения нужно выбрать точку в пределах Алматы.',
    locationError: 'Не удалось определить местоположение',
    locationErrorMessage: 'Проверь, включена ли геолокация на телефоне.',
    confirmOutsideMessage: 'Выбери место проблемы в пределах Алматы.',
  },
  kk: {
    back: 'Артқа',
    title: 'Нүктені таңдаңыз',
    subtitle: 'Картадан мәселенің орнын көрсетіңіз',
    myLocation: 'Менің орналасқан жеріме өту',
    hint: 'Орынды таңдау үшін картаны басыңыз',
    selectedLocation: 'Таңдалған орын',
    addressLoading: 'Мекенжай анықталуда...',
    addressNotFound: 'Мекенжай табылмады',
    addressError: 'Мекенжайды анықтау мүмкін болмады',
    addressUndefined: 'Мекенжай анықталмаған',
    noPoint: 'Нүкте әлі таңдалмаған',
    confirm: 'Орналасқан жерді растау',
    outsidePoint: 'Нүкте Алматыдан тыс жерде',
    outsidePointMessage: 'Мәселенің орнын тек Алматы аумағында таңдауға болады.',
    noLocationAccess: 'Геолокацияға рұқсат жоқ',
    locationPermission: 'Expo Go қолданбасына орналасқан жерді анықтауға рұқсат беріңіз.',
    outsideAlmaty: 'Сіз Алматыдан тыс жердесіз',
    outsideAlmatyMessage: 'Өтініш жасау үшін Алматы аумағындағы нүктені таңдаңыз.',
    locationError: 'Орналасқан жерді анықтау мүмкін болмады',
    locationErrorMessage: 'Телефонда геолокация қосылғанын тексеріңіз.',
    confirmOutsideMessage: 'Мәселенің орнын Алматы аумағында таңдаңыз.',
  },
  en: {
    back: 'Back',
    title: 'Select a location',
    subtitle: 'Mark the issue location on the map',
    myLocation: 'Go to my location',
    hint: 'Tap the map to select a location',
    selectedLocation: 'Selected location',
    addressLoading: 'Finding address...',
    addressNotFound: 'Address not found',
    addressError: 'Unable to determine address',
    addressUndefined: 'Address unavailable',
    noPoint: 'No location selected yet',
    confirm: 'Confirm location',
    outsidePoint: 'Location outside Almaty',
    outsidePointMessage: 'You can only select an issue location within Almaty.',
    noLocationAccess: 'Location access denied',
    locationPermission: 'Allow Expo Go to access your location.',
    outsideAlmaty: 'You are outside Almaty',
    outsideAlmatyMessage: 'Select a location within Almaty to submit a report.',
    locationError: 'Unable to determine your location',
    locationErrorMessage: 'Check that location services are enabled on your phone.',
    confirmOutsideMessage: 'Select the issue location within Almaty.',
  },
};

const ALMATY: Region = {
  latitude: 43.238949,
  longitude: 76.889709,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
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

type SelectedPoint = {
  latitude: number;
  longitude: number;
};

type AddressStatus =
  | 'idle'
  | 'success'
  | 'not_found'
  | 'error';

function getParam(
  value: string | string[] | undefined
): string {
  return Array.isArray(value)
    ? value[0] ?? ''
    : value ?? '';
}

function isInsideAlmaty(
  point: SelectedPoint
): boolean {
  return (
    point.latitude >= ALMATY_BOUNDS.southWest.latitude &&
    point.latitude <= ALMATY_BOUNDS.northEast.latitude &&
    point.longitude >= ALMATY_BOUNDS.southWest.longitude &&
    point.longitude <= ALMATY_BOUNDS.northEast.longitude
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

function formatAddress(
  place: Location.LocationGeocodedAddress
): string {
  const city = place.city || place.region || 'Алматы';
  const street = place.street || '';
  const number = place.streetNumber || '';
  const district = place.district || '';

  const streetAddress = [street, number]
    .filter(Boolean)
    .join(', ');

  return [city, streetAddress || district]
    .filter(Boolean)
    .join(', ');
}

export default function SelectLocationScreen() {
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
  const requestId = useRef(0);

  const params = useLocalSearchParams();

  const draftCategory = getParam(
    params.draftCategory
  );

  const draftDescription = getParam(
    params.draftDescription
  );

  const draftPhotoUri = getParam(
    params.draftPhotoUri
  );

  const draftAddress = getParam(
    params.draftAddress
  );

  const initialLatitude = Number(
    getParam(params.initialLatitude)
  );

  const initialLongitude = Number(
    getParam(params.initialLongitude)
  );

  const hasInitialPoint =
    Number.isFinite(initialLatitude) &&
    Number.isFinite(initialLongitude) &&
    initialLatitude !== 0 &&
    initialLongitude !== 0 &&
    isInsideAlmaty({
      latitude: initialLatitude,
      longitude: initialLongitude,
    });

  const initialPoint: SelectedPoint | null =
    hasInitialPoint
      ? {
          latitude: initialLatitude,
          longitude: initialLongitude,
        }
      : null;

  const [selected, setSelected] =
    useState<SelectedPoint | null>(
      initialPoint
    );

  const [selectedAddress, setSelectedAddress] =
    useState('');

  const [addressStatus, setAddressStatus] =
    useState<AddressStatus>('idle');

  const [addressLoading, setAddressLoading] =
    useState(false);

  const [locating, setLocating] =
    useState(false);

  const [confirming, setConfirming] =
    useState(false);

  const [locationAllowed, setLocationAllowed] =
    useState(false);

  const initialRegion: Region = initialPoint
    ? {
        ...initialPoint,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }
    : ALMATY;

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

  const resolveAddress = async (
    point: SelectedPoint
  ) => {
    const currentRequest = ++requestId.current;

    setAddressLoading(true);
    setSelectedAddress('');
    setAddressStatus('idle');

    try {
      const addresses =
        await Location.reverseGeocodeAsync(point);

      if (
        currentRequest !== requestId.current
      ) {
        return;
      }

      if (addresses.length > 0) {
        setSelectedAddress(
          formatAddress(addresses[0])
        );

        setAddressStatus('success');
      } else {
        setAddressStatus('not_found');
      }
    } catch (error) {
      console.error(
        'Ошибка определения адреса:',
        error
      );

      if (
        currentRequest === requestId.current
      ) {
        setAddressStatus('error');
      }
    } finally {
      if (
        currentRequest === requestId.current
      ) {
        setAddressLoading(false);
      }
    }
  };

  useEffect(() => {
    if (initialPoint) {
      resolveAddress(initialPoint);
    }

    return () => {
      requestId.current += 1;
    };
  }, []);

  const selectPoint = (
    point: SelectedPoint
  ) => {
    if (!isInsideAlmaty(point)) {
      alert(
        t.outsidePoint,
        t.outsidePointMessage,
        undefined,
        {
          type: 'warning',
        }
      );

      return;
    }

    setSelected(point);
    resolveAddress(point);
  };

  const handleMapPress = (
    event: MapPressEvent
  ) => {
    selectPoint(
      event.nativeEvent.coordinate
    );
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

      const point: SelectedPoint = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      if (!isInsideAlmaty(point)) {
        alert(
          t.outsideAlmaty,
          t.outsideAlmatyMessage,
          undefined,
          {
            type: 'warning',
          }
        );

        return;
      }

      mapRef.current?.animateToRegion(
        clampRegion({
          ...point,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        }),
        700
      );

      selectPoint(point);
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

  const confirmLocation = async () => {
    if (!selected || confirming) return;

    if (!isInsideAlmaty(selected)) {
      alert(
        t.outsidePoint,
        t.confirmOutsideMessage,
        undefined,
        {
          type: 'warning',
        }
      );

      return;
    }

    setConfirming(true);

    try {
      let finalAddress = selectedAddress;

      if (
        !finalAddress ||
        addressStatus !== 'success'
      ) {
        try {
          const addresses =
            await Location.reverseGeocodeAsync(
              selected
            );

          if (addresses.length > 0) {
            finalAddress = formatAddress(
              addresses[0]
            );
          }
        } catch (error) {
          console.error(
            'Ошибка определения адреса при подтверждении:',
            error
          );
        }
      }

      if (!finalAddress) {
        finalAddress =
          `${selected.latitude.toFixed(6)}, ${selected.longitude.toFixed(6)}`;
      }

      router.replace({
        pathname: '/screens/CreateReportScreen',
        params: {
          selectedLatitude: String(
            selected.latitude
          ),
          selectedLongitude: String(
            selected.longitude
          ),
          selectedAddress: finalAddress,
          draftCategory,
          draftDescription,
          draftPhotoUri,
          draftAddress,
        },
      });
    } finally {
      setConfirming(false);
    }
  };

  const getDisplayedAddress = (): string => {
    if (!selected) {
      return t.noPoint;
    }

    if (addressStatus === 'not_found') {
      return t.addressNotFound;
    }

    if (addressStatus === 'error') {
      return t.addressError;
    }

    return (
      selectedAddress ||
      t.addressUndefined
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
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
        toolbarEnabled={false}
        onPress={handleMapPress}
      >
        {selected && (
          <Marker
            coordinate={selected}
            pinColor={colors.primary}
          />
        )}
      </MapView>

      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 10,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t.back}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.textDark}
          />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>
            {t.title}
          </Text>

          <Text style={styles.headerSubtitle}>
            {t.subtitle}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.locationButton}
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
              size={22}
              color={colors.primary}
            />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.hint}>
        <Ionicons
          name="finger-print-outline"
          size={17}
          color={colors.primary}
        />

        <Text style={styles.hintText}>
          {t.hint}
        </Text>
      </View>

      <View
        style={[
          styles.bottomCard,
          {
            paddingBottom:
              Math.max(insets.bottom, 12) + 12,
          },
        ]}
      >
        <View style={styles.addressHeader}>
          <View style={styles.addressIcon}>
            <Ionicons
              name="location-outline"
              size={20}
              color={colors.primary}
            />
          </View>

          <View style={styles.addressContent}>
            <Text style={styles.addressLabel}>
              {t.selectedLocation}
            </Text>

            {addressLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator
                  size="small"
                  color={colors.primary}
                />

                <Text
                  style={styles.addressLoadingText}
                >
                  {t.addressLoading}
                </Text>
              </View>
            ) : (
              <Text style={styles.addressText}>
                {getDisplayedAddress()}
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.confirmButton,
            (
              !selected ||
              confirming ||
              addressLoading
            ) &&
              styles.confirmButtonDisabled,
          ]}
          onPress={confirmLocation}
          disabled={
            !selected ||
            confirming ||
            addressLoading
          }
        >
          {confirming ? (
            <ActivityIndicator
              color={colors.onPrimary}
            />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={21}
                color={colors.onPrimary}
              />

              <Text
                style={styles.confirmButtonText}
              >
                {t.confirm}
              </Text>
            </>
          )}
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

    header: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.white,
      paddingHorizontal: 16,
      paddingBottom: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,

      ...Platform.select({
        android: {
          elevation: 4,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.1,
          shadowRadius: 8,
          shadowOffset: {
            width: 0,
            height: 3,
          },
        },
      }),
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: isDark
        ? colors.background
        : '#F3F6F8',
      alignItems: 'center',
      justifyContent: 'center',
    },

    headerText: {
      flex: 1,
    },

    headerTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.textDark,
    },

    headerSubtitle: {
      fontSize: 11,
      color: colors.textGray,
      marginTop: 3,
    },

    locationButton: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: isDark
        ? colors.primary + '20'
        : '#EAF6FA',
      alignItems: 'center',
      justifyContent: 'center',
    },

    hint: {
      position: 'absolute',
      top: 125,
      alignSelf: 'center',
      maxWidth: '90%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.white,
      borderRadius: 25,
      paddingHorizontal: 14,
      paddingVertical: 10,

      ...Platform.select({
        android: {
          elevation: 3,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.08,
          shadowRadius: 7,
          shadowOffset: {
            width: 0,
            height: 2,
          },
        },
      }),
    },

    hintText: {
      flexShrink: 1,
      fontSize: 12,
      color: colors.textDark,
      fontWeight: '500',
    },

    bottomCard: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 17,
      paddingTop: 17,
      backgroundColor: colors.white,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,

      ...Platform.select({
        android: {
          elevation: 8,
        },
        ios: {
          shadowColor: '#000000',
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: {
            width: 0,
            height: -3,
          },
        },
      }),
    },

    addressHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      marginBottom: 17,
    },

    addressIcon: {
      width: 43,
      height: 43,
      borderRadius: 13,
      backgroundColor: isDark
        ? colors.primary + '20'
        : '#EAF6FA',
      alignItems: 'center',
      justifyContent: 'center',
    },

    addressContent: {
      flex: 1,
    },

    addressLabel: {
      fontSize: 11,
      color: colors.textGray,
      marginBottom: 5,
    },

    addressText: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      color: colors.textDark,
    },

    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    addressLoadingText: {
      flexShrink: 1,
      fontSize: 13,
      color: colors.textGray,
    },

    confirmButton: {
      width: '100%',
      minHeight: 51,
      borderRadius: 14,
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      paddingHorizontal: 12,
    },

    confirmButtonDisabled: {
      opacity: 0.5,
    },

    confirmButtonText: {
      flexShrink: 1,
      fontSize: 14,
      fontWeight: '700',
      color: colors.onPrimary,
      textAlign: 'center',
    },
  });
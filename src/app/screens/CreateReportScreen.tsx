import Button from '@/components/Button';
import {
  categories,
  getCategoryLabel,
} from '@/constants/categories';
import { useQalaAlert } from '@/context/AlertContext';
import {
  saveReport,
  type SavedReport,
} from '@/services/reportStorage';
import {
  borderRadius,
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    title: 'Новое обращение',
    photoLabel: 'Фотография проблемы',
    changePhoto: 'Изменить фото',
    takePhoto: 'Сделать фото',
    photoHint: 'Фото помогает быстрее решить проблему',
    removePhoto: 'Удалить фотографию',
    location: 'Местоположение',
    addressPlaceholder: 'Введите адрес проблемы',
    locating: 'Определяем местоположение...',
    detectLocation: 'Определить моё местоположение',
    selectOnMap: 'Выбрать точку на карте',
    locationHint: 'Выберите место, где находится проблема. Это может быть не ваше текущее местоположение.',
    coordinatesSaved: 'Точка для карты сохранена',
    selectCategory: 'Выберите категорию',
    description: 'Дополнительные сведения',
    descriptionPlaceholder: 'Опишите проблему, например: повреждение или поломку',
    saving: 'Сохранение...',
    submit: 'Отправить обращение',
    noAccess: 'Нет доступа',
    galleryPermission: 'Разрешите доступ к фотографиям в настройках телефона.',
    cameraPermission: 'Разрешите доступ к камере в настройках телефона.',
    error: 'Ошибка',
    galleryError: 'Не удалось выбрать фотографию.',
    cameraError: 'Не удалось сделать фотографию.',
    addPhoto: 'Добавить фотографию',
    photoMethod: 'Выберите способ добавления фотографии',
    camera: 'Камера',
    gallery: 'Галерея',
    cancel: 'Отмена',
    locationDenied: 'Доступ не предоставлен',
    locationDeniedMessage: 'Вы можете указать адрес вручную или выбрать точку на карте.',
    locationError: 'Не удалось определить местоположение',
    locationErrorMessage: 'Попробуйте ещё раз или выберите точку на карте.',
    categoryRequired: 'Пожалуйста, укажите категорию проблемы.',
    addDescription: 'Добавьте описание',
    descriptionRequired: 'Пожалуйста, опишите проблему.',
    addressRequiredTitle: 'Укажите местоположение',
    addressRequired: 'Введите адрес, определите GPS или выберите точку на карте.',
    wait: 'Подождите',
    waitLocation: 'Дождитесь определения местоположения.',
    successTitle: 'Обращение создано!',
    successMessage: 'Ваше обращение успешно сохранено.',
    saveError: 'Не удалось сохранить обращение. Попробуйте снова.',
    ok: 'OK',
  },
  kk: {
    title: 'Жаңа өтініш',
    photoLabel: 'Мәселенің фотосуреті',
    changePhoto: 'Фотоны өзгерту',
    takePhoto: 'Фото түсіру',
    photoHint: 'Фото мәселені жылдам шешуге көмектеседі',
    removePhoto: 'Фотосуретті жою',
    location: 'Орналасқан жері',
    addressPlaceholder: 'Мәселенің мекенжайын енгізіңіз',
    locating: 'Орналасқан жер анықталуда...',
    detectLocation: 'Менің орналасқан жерімді анықтау',
    selectOnMap: 'Картадан нүкте таңдау',
    locationHint: 'Мәселе орналасқан жерді таңдаңыз. Бұл сіздің қазіргі орналасқан жеріңіз болмауы мүмкін.',
    coordinatesSaved: 'Картадағы нүкте сақталды',
    selectCategory: 'Санатты таңдаңыз',
    description: 'Қосымша мәліметтер',
    descriptionPlaceholder: 'Мәселені сипаттаңыз, мысалы: зақымдану немесе ақау',
    saving: 'Сақталуда...',
    submit: 'Өтініш жіберу',
    noAccess: 'Қолжетімділік жоқ',
    galleryPermission: 'Телефон баптауларында фотосуреттерге қолжетімділік беріңіз.',
    cameraPermission: 'Телефон баптауларында камераға қолжетімділік беріңіз.',
    error: 'Қате',
    galleryError: 'Фотосуретті таңдау мүмкін болмады.',
    cameraError: 'Фотосурет түсіру мүмкін болмады.',
    addPhoto: 'Фотосурет қосу',
    photoMethod: 'Фотосуретті қосу тәсілін таңдаңыз',
    camera: 'Камера',
    gallery: 'Галерея',
    cancel: 'Бас тарту',
    locationDenied: 'Рұқсат берілмеді',
    locationDeniedMessage: 'Мекенжайды қолмен енгізуге немесе картадан нүкте таңдауға болады.',
    locationError: 'Орналасқан жерді анықтау мүмкін болмады',
    locationErrorMessage: 'Қайталап көріңіз немесе картадан нүкте таңдаңыз.',
    categoryRequired: 'Мәселенің санатын көрсетіңіз.',
    addDescription: 'Сипаттама қосыңыз',
    descriptionRequired: 'Мәселені сипаттаңыз.',
    addressRequiredTitle: 'Орналасқан жерді көрсетіңіз',
    addressRequired: 'Мекенжайды енгізіңіз, GPS арқылы анықтаңыз немесе картадан нүкте таңдаңыз.',
    wait: 'Күте тұрыңыз',
    waitLocation: 'Орналасқан жердің анықталуын күтіңіз.',
    successTitle: 'Өтініш жасалды!',
    successMessage: 'Өтінішіңіз сәтті сақталды.',
    saveError: 'Өтінішті сақтау мүмкін болмады. Қайталап көріңіз.',
    ok: 'OK',
  },
  en: {
    title: 'New report',
    photoLabel: 'Photo of the issue',
    changePhoto: 'Change photo',
    takePhoto: 'Take a photo',
    photoHint: 'A photo helps resolve the issue faster',
    removePhoto: 'Remove photo',
    location: 'Location',
    addressPlaceholder: 'Enter the address of the issue',
    locating: 'Detecting location...',
    detectLocation: 'Detect my location',
    selectOnMap: 'Select a point on the map',
    locationHint: 'Select the location of the issue. It does not have to be your current location.',
    coordinatesSaved: 'Map location saved',
    selectCategory: 'Select a category',
    description: 'Additional details',
    descriptionPlaceholder: 'Describe the issue, such as damage or a malfunction',
    saving: 'Saving...',
    submit: 'Submit report',
    noAccess: 'Access denied',
    galleryPermission: 'Allow access to photos in your phone settings.',
    cameraPermission: 'Allow access to the camera in your phone settings.',
    error: 'Error',
    galleryError: 'Unable to select a photo.',
    cameraError: 'Unable to take a photo.',
    addPhoto: 'Add a photo',
    photoMethod: 'Choose how to add a photo',
    camera: 'Camera',
    gallery: 'Gallery',
    cancel: 'Cancel',
    locationDenied: 'Permission denied',
    locationDeniedMessage: 'You can enter the address manually or select a point on the map.',
    locationError: 'Unable to detect location',
    locationErrorMessage: 'Try again or select a point on the map.',
    categoryRequired: 'Please select the issue category.',
    addDescription: 'Add a description',
    descriptionRequired: 'Please describe the issue.',
    addressRequiredTitle: 'Specify the location',
    addressRequired: 'Enter an address, use GPS, or select a point on the map.',
    wait: 'Please wait',
    waitLocation: 'Wait until your location has been detected.',
    successTitle: 'Report created!',
    successMessage: 'Your report has been successfully saved.',
    saveError: 'Unable to save the report. Please try again.',
    ok: 'OK',
  },
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

type ScreenParams = {
  selectedLatitude?: string;
  selectedLongitude?: string;
  selectedAddress?: string;
  draftCategory?: string;
  draftDescription?: string;
  draftPhotoUri?: string;
  draftAddress?: string;
};

export default function CreateReportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<ScreenParams>();

  const { colors, language, isDark } = useSettings();
  const { alert } = useQalaAlert();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors, isDark),
    [colors, isDark]
  );

  const scrollRef = useRef<ScrollViewInstance>(null);
  const lastAppliedLocation = useRef('');
  const submittingRef = useRef(false);

  const descriptionPosition = useRef(0);
  const addressPosition = useRef(0);

  const activeInput = useRef<
    'address' | 'description' | null
  >(null);

  const [keyboardVisible, setKeyboardVisible] =
    useState(false);

  const [category, setCategory] = useState<string | null>(
    params.draftCategory || null
  );

  const [description, setDescription] = useState(
    params.draftDescription || ''
  );

  const [photoUri, setPhotoUri] = useState<string | null>(
    params.draftPhotoUri || null
  );

  const [address, setAddress] = useState(
    params.selectedAddress || params.draftAddress || ''
  );

  const [coordinates, setCoordinates] =
    useState<Coordinates | null>(() => {
      const latitude = Number(params.selectedLatitude);
      const longitude = Number(params.selectedLongitude);

      if (
        params.selectedLatitude &&
        params.selectedLongitude &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        Math.abs(latitude) <= 90 &&
        Math.abs(longitude) <= 180
      ) {
        return { latitude, longitude };
      }

      return null;
    });

  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const scrollToInput = (
    input: 'address' | 'description',
    animated = true
  ) => {
    const position =
      input === 'description'
        ? descriptionPosition.current
        : addressPosition.current;

    scrollRef.current?.scrollTo({
      y: Math.max(0, position - 90),
      animated,
    });
  };

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios'
        ? 'keyboardWillShow'
        : 'keyboardDidShow';

    const hideEvent =
      Platform.OS === 'ios'
        ? 'keyboardWillHide'
        : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(
      showEvent,
      () => {
        setKeyboardVisible(true);

        if (activeInput.current) {
          const input = activeInput.current;

          setTimeout(() => {
            scrollToInput(input);
          }, Platform.OS === 'ios' ? 100 : 180);
        }
      }
    );

    const hideSubscription = Keyboard.addListener(
      hideEvent,
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (
      !params.selectedLatitude ||
      !params.selectedLongitude
    ) {
      return;
    }

    const key = [
      params.selectedLatitude,
      params.selectedLongitude,
      params.selectedAddress || '',
    ].join('|');

    if (lastAppliedLocation.current === key) {
      return;
    }

    const latitude = Number(params.selectedLatitude);
    const longitude = Number(params.selectedLongitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return;
    }

    lastAppliedLocation.current = key;

    setCoordinates({ latitude, longitude });

    if (params.selectedAddress) {
      setAddress(params.selectedAddress);
    }
  }, [
    params.selectedLatitude,
    params.selectedLongitude,
    params.selectedAddress,
  ]);

  const chooseFromGallery = async () => {
    if (submittingRef.current) return;

    try {
      Keyboard.dismiss();

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        alert(
          t.noAccess,
          t.galleryPermission,
          undefined,
          {
            type: 'warning',
          }
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 0.8,
        });

      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Ошибка выбора фото:', error);

      alert(
        t.error,
        t.galleryError,
        undefined,
        {
          type: 'error',
        }
      );
    }
  };

  const takePhoto = async () => {
    if (submittingRef.current) return;

    try {
      Keyboard.dismiss();

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        alert(
          t.noAccess,
          t.cameraPermission,
          undefined,
          {
            type: 'warning',
          }
        );
        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          allowsEditing: false,
          quality: 0.8,
        });

      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Ошибка камеры:', error);

      alert(
        t.error,
        t.cameraError,
        undefined,
        {
          type: 'error',
        }
      );
    }
  };

  const handlePhotoPress = () => {
    if (submittingRef.current) return;

    Keyboard.dismiss();

    alert(
      t.addPhoto,
      t.photoMethod,
      [
        {
          text: t.camera,
          onPress: takePhoto,
        },
        {
          text: t.gallery,
          onPress: chooseFromGallery,
        },
        {
          text: t.cancel,
          style: 'cancel',
        },
      ],
      {
        type: 'question',
        cancelable: true,
      }
    );
  };

  const detectLocation = async () => {
    if (isLocating || submittingRef.current) return;

    Keyboard.dismiss();
    setIsLocating(true);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        alert(
          t.locationDenied,
          t.locationDeniedMessage,
          undefined,
          {
            type: 'warning',
          }
        );
        return;
      }

      const position =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      const { latitude, longitude } = position.coords;

      setCoordinates({ latitude, longitude });

      let formattedAddress =
        `${latitude.toFixed(6)}, ` +
        `${longitude.toFixed(6)}`;

      try {
        const places =
          await Location.reverseGeocodeAsync({
            latitude,
            longitude,
          });

        const place = places[0];

        if (place) {
          const street = [
            place.street,
            place.streetNumber,
          ]
            .filter(Boolean)
            .join(', ');

          const result = [
            place.city || place.region,
            street,
          ]
            .filter(Boolean)
            .join(', ');

          if (result) {
            formattedAddress = result;
          }
        }
      } catch (error) {
        console.log(
          'Не удалось определить адрес:',
          error
        );
      }

      setAddress(formattedAddress);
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
      setIsLocating(false);
    }
  };

  const openLocationPicker = () => {
    if (submittingRef.current) return;

    Keyboard.dismiss();

    router.push({
      pathname: '/screens/SelectLocationScreen',
      params: {
        draftCategory: category || '',
        draftDescription: description,
        draftPhotoUri: photoUri || '',
        draftAddress: address,
        ...(coordinates
          ? {
              initialLatitude: String(
                coordinates.latitude
              ),
              initialLongitude: String(
                coordinates.longitude
              ),
            }
          : {}),
      },
    });
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;

    Keyboard.dismiss();

    if (!category) {
      alert(
        t.selectCategory,
        t.categoryRequired,
        undefined,
        {
          type: 'warning',
        }
      );
      return;
    }

    if (!description.trim()) {
      alert(
        t.addDescription,
        t.descriptionRequired,
        undefined,
        {
          type: 'warning',
        }
      );
      return;
    }

    if (!address.trim()) {
      alert(
        t.addressRequiredTitle,
        t.addressRequired,
        undefined,
        {
          type: 'warning',
        }
      );
      return;
    }

    if (isLocating) {
      alert(
        t.wait,
        t.waitLocation,
        undefined,
        {
          type: 'warning',
        }
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    let submitted = false;

    try {
      const now = new Date();

      const selectedCategory = categories.find(
        (item) => item.id === category
      );

      const report: SavedReport = {
        id: `QF-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 10)}`,
        title: selectedCategory
          ? getCategoryLabel(
              selectedCategory.id,
              'ru'
            )
          : 'Новое обращение',
        category,
        description: description.trim(),
        address: address.trim(),
        date: now.toLocaleDateString('ru-RU'),
        status: 'new',
        createdAt: now.toISOString(),
        photoUri: photoUri ?? undefined,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
      };

      await saveReport(report);

      submitted = true;

      alert(
        t.successTitle,
        t.successMessage,
        [
          {
            text: t.ok,
            onPress: () =>
              router.replace('/(tabs)'),
          },
        ],
        {
          type: 'success',
          cancelable: false,
        }
      );
    } catch (error) {
      console.error(
        'Ошибка сохранения:',
        error
      );

      alert(
        t.error,
        t.saveError,
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      if (!submitted) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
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
          disabled={isSubmitting}
          onPress={() => {
            if (submittingRef.current) return;

            Keyboard.dismiss();
            router.back();
          }}
          style={styles.backBtn}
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

        <View style={styles.backBtn} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
        keyboardVerticalOffset={0}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scroll,
            keyboardVisible &&
              styles.scrollWithKeyboard,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets={
            Platform.OS === 'ios'
          }
        >
          <Text style={styles.label}>
            {t.photoLabel}
          </Text>

          <TouchableOpacity
            style={styles.photoBox}
            activeOpacity={0.7}
            onPress={handlePhotoPress}
            disabled={isSubmitting}
          >
            {photoUri ? (
              <View style={styles.previewWrap}>
                <Image
                  source={{ uri: photoUri }}
                  style={styles.photoPreview}
                  resizeMode="cover"
                />

                <View
                  style={styles.changePhotoButton}
                >
                  <Ionicons
                    name="camera-outline"
                    size={18}
                    color={colors.onPrimary}
                  />

                  <Text
                    style={styles.changePhotoText}
                  >
                    {t.changePhoto}
                  </Text>
                </View>
              </View>
            ) : (
              <>
                <View
                  style={styles.photoIconWrap}
                >
                  <Ionicons
                    name="camera"
                    size={28}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.photoText}>
                  {t.takePhoto}
                </Text>

                <Text style={styles.photoHint}>
                  {t.photoHint}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {photoUri && (
            <TouchableOpacity
              style={styles.removePhotoButton}
              disabled={isSubmitting}
              onPress={() =>
                setPhotoUri(null)
              }
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color={colors.textGray}
              />

              <Text
                style={styles.removePhotoText}
              >
                {t.removePhoto}
              </Text>
            </TouchableOpacity>
          )}

          <Text style={styles.label}>
            {t.location}
          </Text>

          <View
            style={styles.locationBox}
            onLayout={(event) => {
              addressPosition.current =
                event.nativeEvent.layout.y;
            }}
          >
            <Ionicons
              name="location-outline"
              size={20}
              color={colors.primary}
            />

            <TextInput
              style={styles.locationInput}
              placeholder={t.addressPlaceholder}
              placeholderTextColor={
                isDark
                  ? colors.textGray
                  : colors.textLight
              }
              value={address}
              editable={!isSubmitting}
              onChangeText={(text) => {
                setAddress(text);
                setCoordinates(null);
              }}
              onFocus={() => {
                activeInput.current = 'address';

                setTimeout(() => {
                  scrollToInput('address');
                }, 250);
              }}
              onBlur={() => {
                if (
                  activeInput.current === 'address'
                ) {
                  activeInput.current = null;
                }
              }}
              returnKeyType="done"
              keyboardAppearance={
                isDark ? 'dark' : 'light'
              }
              selectionColor={colors.primary}
            />
          </View>

          <TouchableOpacity
            style={styles.detectLocationButton}
            onPress={detectLocation}
            disabled={isLocating || isSubmitting}
            activeOpacity={0.8}
          >
            {isLocating ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />
            ) : (
              <Ionicons
                name="navigate-outline"
                size={18}
                color={colors.primary}
              />
            )}

            <Text
              style={styles.detectLocationText}
            >
              {isLocating
                ? t.locating
                : t.detectLocation}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mapPickerButton}
            onPress={openLocationPicker}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            <Ionicons
              name="map-outline"
              size={19}
              color={colors.primary}
            />

            <Text
              style={styles.mapPickerText}
            >
              {t.selectOnMap}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.primary}
            />
          </TouchableOpacity>

          <Text style={styles.locationHint}>
            {t.locationHint}
          </Text>

          {coordinates && (
            <View
              style={styles.coordinatesBadge}
            >
              <Ionicons
                name="checkmark-circle"
                size={17}
                color={colors.primary}
              />

              <Text
                style={styles.coordinatesText}
              >
                {t.coordinatesSaved}
              </Text>
            </View>
          )}

          <Text style={styles.label}>
            {t.selectCategory}
          </Text>

          <View
            style={styles.categoriesGrid}
          >
            {categories.map((item) => {
              const active =
                category === item.id;

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.catCard,
                    active &&
                      styles.catCardActive,
                  ]}
                  disabled={isSubmitting}
                  onPress={() =>
                    setCategory(item.id)
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={
                      active
                        ? colors.primary
                        : colors.textGray
                    }
                  />

                  <Text
                    style={[
                      styles.catLabel,
                      active && {
                        color:
                          colors.primary,
                      },
                    ]}
                  >
                    {getCategoryLabel(
                      item.id,
                      language
                    )}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            onLayout={(event) => {
              descriptionPosition.current =
                event.nativeEvent.layout.y;
            }}
          >
            <Text style={styles.label}>
              {t.description}
            </Text>

            <TextInput
              style={styles.textarea}
              placeholder={
                t.descriptionPlaceholder
              }
              placeholderTextColor={
                isDark
                  ? colors.textGray
                  : colors.textLight
              }
              multiline
              numberOfLines={4}
              value={description}
              editable={!isSubmitting}
              onChangeText={setDescription}
              onFocus={() => {
                activeInput.current = 'description';

                setTimeout(() => {
                  scrollToInput('description');
                }, 250);
              }}
              onBlur={() => {
                if (
                  activeInput.current === 'description'
                ) {
                  activeInput.current = null;
                }
              }}
              textAlignVertical="top"
              scrollEnabled
              keyboardAppearance={
                isDark ? 'dark' : 'light'
              }
              selectionColor={colors.primary}
            />
          </View>

          <View
            style={styles.submitWrapper}
          >
            <Button
              title={
                isSubmitting
                  ? t.saving
                  : t.submit
              }
              onPress={handleSubmit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
        : colors.white,
    },

    keyboardContainer: {
      flex: 1,
    },

    scrollView: {
      flex: 1,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.white,
    },

    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },

    headerTitle: {
      fontSize: fontSize.md,
      fontWeight: '600',
      color: colors.textDark,
      flexShrink: 1,
      textAlign: 'center',
    },

    scroll: {
      padding: spacing.md,
      paddingBottom: spacing.xxl,
      flexGrow: 1,
    },

    scrollWithKeyboard: {
      paddingBottom: 160,
    },

    label: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      marginBottom: spacing.sm,
      marginTop: spacing.md,
    },

    photoBox: {
      borderWidth: 2,
      borderColor: colors.primary,
      borderStyle: 'dashed',
      borderRadius: borderRadius.lg,
      paddingVertical: spacing.xl,
      alignItems: 'center',
      backgroundColor:
        colors.primary + (isDark ? '10' : '08'),
      overflow: 'hidden',
    },

    photoIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor:
        colors.primary + (isDark ? '25' : '15'),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },

    photoText: {
      fontSize: fontSize.md,
      color: colors.primary,
      fontWeight: '600',
      marginBottom: 4,
    },

    photoHint: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      textAlign: 'center',
    },

    previewWrap: {
      width: '100%',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
    },

    photoPreview: {
      width: '100%',
      height: 220,
      borderRadius: borderRadius.md,
    },

    changePhotoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
      borderRadius: borderRadius.md,
      marginTop: spacing.md,
    },

    changePhotoText: {
      color: colors.onPrimary,
      fontSize: fontSize.sm,
      fontWeight: '600',
    },

    removePhotoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: spacing.sm,
      paddingVertical: 8,
    },

    removePhotoText: {
      fontSize: fontSize.xs,
      color: colors.textGray,
    },

    locationBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: isDark
        ? colors.white
        : colors.background,
      padding: spacing.md,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },

    locationInput: {
      flex: 1,
      fontSize: fontSize.sm,
      color: colors.textDark,
      paddingVertical: 2,
    },

    detectLocationButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      marginTop: spacing.sm,
      borderRadius: borderRadius.md,
      backgroundColor:
        colors.primary + (isDark ? '20' : '10'),
    },

    detectLocationText: {
      fontSize: fontSize.sm,
      color: colors.primary,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'center',
    },

    mapPickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingVertical: 13,
      paddingHorizontal: 14,
      marginTop: 9,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor:
        colors.primary + (isDark ? '65' : '45'),
      backgroundColor: colors.white,
    },

    mapPickerText: {
      flex: 1,
      textAlign: 'center',
      fontSize: fontSize.sm,
      color: colors.primary,
      fontWeight: '700',
    },

    locationHint: {
      fontSize: fontSize.xs,
      color: isDark
        ? colors.textGray
        : colors.textLight,
      marginTop: 8,
      lineHeight: 17,
    },

    coordinatesBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: borderRadius.md,
      backgroundColor:
        colors.primary + (isDark ? '20' : '10'),
    },

    coordinatesText: {
      color: colors.primary,
      fontSize: fontSize.xs,
      fontWeight: '600',
      flexShrink: 1,
    },

    categoriesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },

    catCard: {
      width: '31.5%',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      alignItems: 'center',
      backgroundColor: colors.white,
    },

    catCardActive: {
      borderColor: colors.primary,
      backgroundColor:
        colors.primary + (isDark ? '20' : '10'),
    },

    catLabel: {
      fontSize: fontSize.xs,
      textAlign: 'center',
      color: colors.textDark,
      marginTop: 6,
      fontWeight: '500',
    },

    textarea: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      fontSize: fontSize.sm,
      minHeight: 100,
      textAlignVertical: 'top',
      color: colors.textDark,
      marginBottom: spacing.md,
      backgroundColor: colors.white,
    },

    submitWrapper: {
      marginTop: spacing.sm,
    },
  });
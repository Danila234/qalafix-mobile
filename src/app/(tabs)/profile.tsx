import Card from '@/components/Card';
import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import { getAppStatistics, type AppStatistics } from '@/services/statisticsStorage';
import { supabase } from '@/services/supabase';
import {
  borderRadius,
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    profile: 'Профиль',
    user: 'Пользователь',
    citizen: 'Гражданин',
    city: 'Алматы',
    editProfile: 'Редактировать профиль',
    myComplaints: 'Мои жалобы',
    complaintsDescription: 'История и результаты рассмотрения',
    activity: 'Моя активность',
    details: 'Подробнее',
    created: 'Создано',
    resolved: 'Решено',
    points: 'Баллы',
    awards: 'Полученные награды',
    of: 'из',
    firstAward: 'Первое обращение',
    tenAward: '10 обращений',
    helperAward: 'Помощник',
    firstDescription: 'Создайте первое обращение.',
    tenDescription: 'Создайте 10 обращений.',
    helperDescription: 'Добейтесь решения 5 обращений.',
    awardReceived: 'Награда получена!',
    progress: 'Прогресс достижений',
    logout: 'Выйти из аккаунта',
    logoutTitle: 'Выход из аккаунта',
    logoutMessage: 'Вы действительно хотите выйти?',
    logoutAction: 'Выйти',
    logoutError: 'Не удалось выйти из аккаунта.',
    changePhoto: 'Изменить фотографию',
    fullName: 'Имя и фамилия',
    namePlaceholder: 'Введите имя и фамилию',
    email: 'Электронная почта',
    phone: 'Номер телефона',
    district: 'Район проживания',
    selectDistrict: 'Выберите район',
    saving: 'Сохранение...',
    save: 'Сохранить изменения',
    noAccess: 'Нет доступа',
    galleryPermission: 'Разрешите доступ к фотографиям в настройках телефона.',
    cameraPermission: 'Разрешите доступ к камере в настройках телефона.',
    galleryError: 'Не удалось выбрать фотографию.',
    cameraError: 'Не удалось сделать фотографию.',
    photoTitle: 'Фотография профиля',
    chooseAction: 'Выберите действие',
    takePhoto: 'Сделать фото',
    gallery: 'Выбрать из галереи',
    otherActions: 'Другие действия',
    removePhotoQuestion: 'Удалить текущую фотографию?',
    removePhoto: 'Удалить фото',
    cancel: 'Отмена',
    error: 'Ошибка',
    enterName: 'Введите имя',
    nameError: 'Имя пользователя не может быть пустым.',
    invalidEmail: 'Некорректная почта',
    emailError: 'Введите действительный адрес электронной почты.',
    invalidPhone: 'Некорректный номер',
    phoneError: 'Введите полный номер телефона.',
    saveError: 'Не удалось сохранить изменения.',
  },

  kk: {
    profile: 'Профиль',
    user: 'Пайдаланушы',
    citizen: 'Азамат',
    city: 'Алматы',
    editProfile: 'Профильді өңдеу',
    myComplaints: 'Менің шағымдарым',
    complaintsDescription: 'Шағымдар тарихы және қарау нәтижелері',
    activity: 'Менің белсенділігім',
    details: 'Толығырақ',
    created: 'Жасалды',
    resolved: 'Шешілді',
    points: 'Ұпайлар',
    awards: 'Алынған марапаттар',
    of: '/',
    firstAward: 'Алғашқы өтініш',
    tenAward: '10 өтініш',
    helperAward: 'Көмекші',
    firstDescription: 'Алғашқы өтінішіңізді жасаңыз.',
    tenDescription: '10 өтініш жасаңыз.',
    helperDescription: '5 өтініштің шешілуіне қол жеткізіңіз.',
    awardReceived: 'Марапат алынды!',
    progress: 'Жетістіктер барысы',
    logout: 'Аккаунттан шығу',
    logoutTitle: 'Аккаунттан шығу',
    logoutMessage: 'Шынымен шыққыңыз келе ме?',
    logoutAction: 'Шығу',
    logoutError: 'Аккаунттан шығу мүмкін болмады.',
    changePhoto: 'Фотосуретті өзгерту',
    fullName: 'Аты және тегі',
    namePlaceholder: 'Атыңыз бен тегіңізді енгізіңіз',
    email: 'Электрондық пошта',
    phone: 'Телефон нөмірі',
    district: 'Тұрғылықты аудан',
    selectDistrict: 'Ауданды таңдаңыз',
    saving: 'Сақталуда...',
    save: 'Өзгерістерді сақтау',
    noAccess: 'Рұқсат жоқ',
    galleryPermission: 'Телефон баптауларында фотосуреттерге рұқсат беріңіз.',
    cameraPermission: 'Телефон баптауларында камераға рұқсат беріңіз.',
    galleryError: 'Фотосуретті таңдау мүмкін болмады.',
    cameraError: 'Фотосурет түсіру мүмкін болмады.',
    photoTitle: 'Профиль фотосуреті',
    chooseAction: 'Әрекетті таңдаңыз',
    takePhoto: 'Фото түсіру',
    gallery: 'Галереядан таңдау',
    otherActions: 'Басқа әрекеттер',
    removePhotoQuestion: 'Ағымдағы фотосуретті жою керек пе?',
    removePhoto: 'Фотосуретті жою',
    cancel: 'Бас тарту',
    error: 'Қате',
    enterName: 'Атыңызды енгізіңіз',
    nameError: 'Пайдаланушы аты бос болмауы керек.',
    invalidEmail: 'Қате пошта мекенжайы',
    emailError: 'Дұрыс электрондық пошта мекенжайын енгізіңіз.',
    invalidPhone: 'Қате телефон нөмірі',
    phoneError: 'Телефон нөмірін толық енгізіңіз.',
    saveError: 'Өзгерістерді сақтау мүмкін болмады.',
  },

  en: {
    profile: 'Profile',
    user: 'User',
    citizen: 'Citizen',
    city: 'Almaty',
    editProfile: 'Edit profile',
    myComplaints: 'My complaints',
    complaintsDescription: 'Complaint history and review results',
    activity: 'My activity',
    details: 'Details',
    created: 'Created',
    resolved: 'Resolved',
    points: 'Points',
    awards: 'Achievements',
    of: 'of',
    firstAward: 'First report',
    tenAward: '10 reports',
    helperAward: 'Helper',
    firstDescription: 'Create your first report.',
    tenDescription: 'Create 10 reports.',
    helperDescription: 'Get 5 reports resolved.',
    awardReceived: 'Achievement unlocked!',
    progress: 'Achievement progress',
    logout: 'Log out',
    logoutTitle: 'Log out',
    logoutMessage: 'Are you sure you want to log out?',
    logoutAction: 'Log out',
    logoutError: 'Unable to log out.',
    changePhoto: 'Change photo',
    fullName: 'Full name',
    namePlaceholder: 'Enter your full name',
    email: 'Email address',
    phone: 'Phone number',
    district: 'District',
    selectDistrict: 'Select a district',
    saving: 'Saving...',
    save: 'Save changes',
    noAccess: 'Access denied',
    galleryPermission: 'Allow photo access in your phone settings.',
    cameraPermission: 'Allow camera access in your phone settings.',
    galleryError: 'Unable to select a photo.',
    cameraError: 'Unable to take a photo.',
    photoTitle: 'Profile photo',
    chooseAction: 'Choose an action',
    takePhoto: 'Take a photo',
    gallery: 'Choose from gallery',
    otherActions: 'Other actions',
    removePhotoQuestion: 'Remove your current photo?',
    removePhoto: 'Remove photo',
    cancel: 'Cancel',
    error: 'Error',
    enterName: 'Enter your name',
    nameError: 'Your name cannot be empty.',
    invalidEmail: 'Invalid email',
    emailError: 'Enter a valid email address.',
    invalidPhone: 'Invalid phone number',
    phoneError: 'Enter your full phone number.',
    saveError: 'Unable to save changes.',
  },
};

const districts = [
  {
    ru: 'Алатауский район',
    kk: 'Алатау ауданы',
    en: 'Alatau district',
  },
  {
    ru: 'Алмалинский район',
    kk: 'Алмалы ауданы',
    en: 'Almaly district',
  },
  {
    ru: 'Ауэзовский район',
    kk: 'Әуезов ауданы',
    en: 'Auezov district',
  },
  {
    ru: 'Бостандыкский район',
    kk: 'Бостандық ауданы',
    en: 'Bostandyk district',
  },
  {
    ru: 'Жетысуский район',
    kk: 'Жетісу ауданы',
    en: 'Zhetysu district',
  },
  {
    ru: 'Медеуский район',
    kk: 'Медеу ауданы',
    en: 'Medeu district',
  },
  {
    ru: 'Наурызбайский район',
    kk: 'Наурызбай ауданы',
    en: 'Nauryzbay district',
  },
  {
    ru: 'Турксибский район',
    kk: 'Түрксіб ауданы',
    en: 'Turksib district',
  },
];

const formatPhone = (value: string) => {
  let digits = value.replace(/\D/g, '');

  if (!digits) return '';

  if (digits.startsWith('8')) {
    digits = '7' + digits.slice(1);
  }

  if (!digits.startsWith('7')) {
    digits = '7' + digits;
  }

  digits = digits.slice(0, 11);

  let result = '+7';

  if (digits.length > 1) {
    result += ' (' + digits.slice(1, 4);
  }

  if (digits.length >= 4) {
    result += ')';
  }

  if (digits.length > 4) {
    result += ' ' + digits.slice(4, 7);
  }

  if (digits.length > 7) {
    result += '-' + digits.slice(7, 9);
  }

  if (digits.length > 9) {
    result += '-' + digits.slice(9, 11);
  }

  return result;
};

export default function ProfileScreen() {
  const router = useRouter();
  const { alert } = useQalaAlert();
  const insets = useSafeAreaInsets();

  const { user, logout, updateProfile } = useAuth();
  const { colors, language } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const getDistrictName = (value: string) => {
    const district = districts.find(
      (item) =>
        item.ru === value ||
        item.kk === value ||
        item.en === value
    );

    return district ? district[language] : value;
  };

  const userId = user?.id;

  const [snapshot, setSnapshot] = useState<{
    userId: string;
    data: AppStatistics;
  } | null>(null);

  const visibleStatistics =
    snapshot?.userId === userId
      ? snapshot?.data
      : undefined;

  const createdCount =
    visibleStatistics?.personal.total ?? 0;

  const resolvedCount =
    visibleStatistics?.personal.resolved ?? 0;

  const [editVisible, setEditVisible] = useState(false);
  const [districtVisible, setDistrictVisible] = useState(false);

  const [draftName, setDraftName] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftDistrict, setDraftDistrict] = useState('');
  const [draftAvatar, setDraftAvatar] = useState<string | undefined>();

  const [avatarChanged, setAvatarChanged] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const savingRef = useRef(false);
  const editUserIdRef = useRef<string | undefined>(undefined);
  const currentUserIdRef = useRef(userId);

  currentUserIdRef.current = userId;

  const points =
    visibleStatistics?.personal.points ?? 0;

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;

      let active = true;
      let loading = false;
      let pending = false;
      let debounce: ReturnType<typeof setTimeout> | undefined;

      const loadStatistics = async () => {
        if (!active) return;

        if (loading) {
          pending = true;
          return;
        }

        loading = true;

        try {
          const result = await getAppStatistics();

          if (active) {
            setSnapshot({
              userId,
              data: result,
            });
          }
        } catch (error) {
          if (active) {
            console.error(
              'Ошибка загрузки статистики:',
              error
            );
          }
        } finally {
          loading = false;

          if (active && pending) {
            pending = false;
            void loadStatistics();
          }
        }
      };

      const scheduleRefresh = () => {
        if (
          !active ||
          AppState.currentState !== 'active'
        ) {
          return;
        }

        if (debounce !== undefined) {
          clearTimeout(debounce);
        }

        debounce = setTimeout(
          () => void loadStatistics(),
          500
        );
      };

      const channel = supabase
        .channel(
          `qalafix-profile-${userId}-${Date.now()}`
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
          if (status === 'SUBSCRIBED') {
            scheduleRefresh();
          }
        });

      void loadStatistics();

      const interval = setInterval(() => {
        if (AppState.currentState === 'active') {
          void loadStatistics();
        }
      }, 60000);

      const subscription = AppState.addEventListener(
        'change',
        (state) => {
          if (state === 'active') {
            void loadStatistics();
          }
        }
      );

      return () => {
        active = false;

        clearInterval(interval);

        if (debounce !== undefined) {
          clearTimeout(debounce);
        }

        subscription.remove();

        void supabase.removeChannel(channel);
      };
    }, [userId])
  );

  const openEditProfile = () => {
    if (!user || savingRef.current) return;

    editUserIdRef.current = user.id;

    setDraftName(user.name || '');
    setDraftEmail(user.contactEmail ?? user.email ?? '');
    setDraftPhone(user.phone || '');
    setDraftDistrict(user.district || '');
    setDraftAvatar(user.avatarUri);
    setAvatarChanged(false);
    setDistrictVisible(false);
    setEditVisible(true);
  };

  const closeEditProfile = () => {
    if (savingRef.current) return;

    editUserIdRef.current = undefined;

    setEditVisible(false);
    setDistrictVisible(false);
    setAvatarChanged(false);
  };

  const handlePhoneChange = (text: string) => {
    const previousDigits = draftPhone.replace(/\D/g, '');
    const nextDigits = text.replace(/\D/g, '');

    if (
      text.length < draftPhone.length &&
      nextDigits === previousDigits
    ) {
      setDraftPhone(
        formatPhone(nextDigits.slice(0, -1))
      );

      return;
    }

    setDraftPhone(formatPhone(text));
  };

  const canEditAvatar = () => {
    return (
      !savingRef.current &&
      !!editUserIdRef.current &&
      editUserIdRef.current === currentUserIdRef.current
    );
  };

  const chooseAvatar = async () => {
    if (!canEditAvatar()) return;

    const expectedUserId = editUserIdRef.current;

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        alert(
          t.noAccess,
          t.galleryPermission,
          undefined,
          { type: 'warning' }
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (
        !result.canceled &&
        result.assets.length > 0 &&
        canEditAvatar() &&
        editUserIdRef.current === expectedUserId
      ) {
        setDraftAvatar(result.assets[0].uri);
        setAvatarChanged(true);
      }
    } catch (error) {
      console.error(
        'Ошибка выбора аватарки:',
        error
      );

      alert(
        t.error,
        t.galleryError,
        undefined,
        { type: 'error' }
      );
    }
  };

  const takeAvatarPhoto = async () => {
    if (!canEditAvatar()) return;

    const expectedUserId = editUserIdRef.current;

    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        alert(
          t.noAccess,
          t.cameraPermission,
          undefined,
          { type: 'warning' }
        );

        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (
        !result.canceled &&
        result.assets.length > 0 &&
        canEditAvatar() &&
        editUserIdRef.current === expectedUserId
      ) {
        setDraftAvatar(result.assets[0].uri);
        setAvatarChanged(true);
      }
    } catch (error) {
      console.error(
        'Ошибка камеры:',
        error
      );

      alert(
        t.error,
        t.cameraError,
        undefined,
        { type: 'error' }
      );
    }
  };

  const handleAvatarPress = () => {
    if (!canEditAvatar()) return;

    alert(
      t.photoTitle,
      t.chooseAction,
      [
        {
          text: t.takePhoto,
          onPress: takeAvatarPhoto,
        },
        {
          text: t.gallery,
          onPress: chooseAvatar,
        },
        {
          text: t.otherActions,
          onPress: () => {
            if (!canEditAvatar()) return;

            alert(
              t.photoTitle,
              t.removePhotoQuestion,
              [
                {
                  text: t.cancel,
                  style: 'cancel',
                },
                {
                  text: t.removePhoto,
                  style: 'destructive',
                  onPress: () => {
                    if (!canEditAvatar()) return;

                    setDraftAvatar(undefined);
                    setAvatarChanged(true);
                  },
                },
              ],
              { type: 'delete' }
            );
          },
        },
      ],
      {
        cancelable: true,
        type: 'question',
      }
    );
  };

  const handleSaveProfile = async () => {
    if (
      savingRef.current ||
      !user ||
      !user.id ||
      editUserIdRef.current !== user.id
    ) {
      return;
    }

    const expectedUserId = user.id;
    const email = draftEmail.trim();
    const phone = draftPhone.replace(/\D/g, '');

    if (!draftName.trim()) {
      alert(
        t.enterName,
        t.nameError,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      alert(
        t.invalidEmail,
        t.emailError,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    if (phone && !/^7\d{10}$/.test(phone)) {
      alert(
        t.invalidPhone,
        t.phoneError,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    savingRef.current = true;
    setIsSaving(true);

    try {
      await updateProfile({
        name: draftName.trim(),
        contactEmail: email,
        phone: phone ? formatPhone(phone) : '',
        district: draftDistrict,
        ...(avatarChanged
          ? { avatarUri: draftAvatar }
          : {}),
      });

      if (
        currentUserIdRef.current === expectedUserId
      ) {
        editUserIdRef.current = undefined;

        setEditVisible(false);
        setDistrictVisible(false);
        setAvatarChanged(false);
      }
    } catch (error) {
      console.error(
        'Ошибка сохранения профиля:',
        error
      );

      if (
        currentUserIdRef.current === expectedUserId
      ) {
        alert(
          t.error,
          t.saveError,
          undefined,
          { type: 'error' }
        );
      }
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    if (savingRef.current) return;

    alert(
      t.logoutTitle,
      t.logoutMessage,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.logoutAction,
          style: 'destructive',
          onPress: async () => {
            if (savingRef.current) return;

            try {
              await logout();

              router.replace(
                '/screens/SplashScreen' as any
              );
            } catch {
              alert(
                t.error,
                t.logoutError,
                undefined,
                { type: 'error' }
              );
            }
          },
        },
      ],
      { type: 'logout' }
    );
  };

  const awards = [
    {
      id: 'first',
      label: t.firstAward,
      icon: 'star' as const,
      color: colors.warning,
      unlocked:
        visibleStatistics?.achievements.firstReport ?? false,
      description: t.firstDescription,
    },
    {
      id: 'ten',
      label: t.tenAward,
      icon: 'leaf' as const,
      color: colors.success,
      unlocked:
        visibleStatistics?.achievements.tenReports ?? false,
      description: t.tenDescription,
    },
    {
      id: 'helper',
      label: t.helperAward,
      icon: 'ribbon' as const,
      color: colors.primary,
      unlocked:
        visibleStatistics?.achievements.fiveResolved ?? false,
      description: t.helperDescription,
    },
  ];

  const unlockedAwards = awards.filter(
    (award) => award.unlocked
  ).length;

  const statistics = [
    {
      id: 'created',
      value: createdCount,
      label: t.created,
      icon: 'document-text-outline' as const,
      color: colors.primary,
    },
    {
      id: 'resolved',
      value: resolvedCount,
      label: t.resolved,
      icon: 'checkmark-circle-outline' as const,
      color: colors.success,
    },
    {
      id: 'points',
      value: points,
      label: t.points,
      icon: 'flash-outline' as const,
      color: colors.warning,
    },
  ];

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 12 },
        ]}
      >
        <Text style={styles.headerTitle}>
          {t.profile}
        </Text>

        <TouchableOpacity
          style={styles.headerIcon}
          activeOpacity={0.7}
          onPress={() =>
            router.push('/screens/SettingsScreen' as any)
          }
        >
          <Ionicons
            name="settings-outline"
            size={23}
            color={colors.textDark}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom: Math.max(
              spacing.lg,
              insets.bottom + 16
            ),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.userCard}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={openEditProfile}
            style={styles.avatarWrapper}
          >
            <View style={styles.avatarBorder}>
              <Image
                source={
                  user?.avatarUri
                    ? { uri: user.avatarUri }
                    : require('../../../assets/images/cat.jpg')
                }
                style={styles.avatar}
              />
            </View>

            <View style={styles.avatarCamera}>
              <Ionicons
                name="camera"
                size={17}
                color={colors.onPrimary}
              />
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>
            {user?.name || t.user}
          </Text>

          <View style={styles.roleRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={colors.textGray}
            />

            <Text style={styles.role}>
              {t.citizen} · {user?.district
                ? getDistrictName(user.district)
                : t.city}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={openEditProfile}
            activeOpacity={0.75}
          >
            <Ionicons
              name="create-outline"
              size={20}
              color={colors.primary}
            />

            <Text style={styles.editProfileButtonText}>
              {t.editProfile}
            </Text>
          </TouchableOpacity>
        </Card>

        <TouchableOpacity
          style={styles.complaintsTouchable}
          activeOpacity={0.8}
          disabled={!userId || isSaving}
          accessibilityRole="button"
          accessibilityLabel={t.myComplaints}
          accessibilityHint={t.complaintsDescription}
          onPress={() =>
            router.push('/screens/MyComplaintsScreen' as any)
          }
        >
          <Card style={styles.complaintsCard}>
            <View style={styles.complaintsIcon}>
              <Ionicons
                name="flag-outline"
                size={23}
                color={colors.primary}
              />
            </View>

            <View style={styles.complaintsContent}>
              <Text style={styles.complaintsTitle}>
                {t.myComplaints}
              </Text>

              <Text style={styles.complaintsDescription}>
                {t.complaintsDescription}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textGray}
            />
          </Card>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t.activity}
          </Text>

          <TouchableOpacity
            style={styles.detailsButton}
            activeOpacity={0.7}
            onPress={() =>
              router.push('/screens/StatisticsScreen' as any)
            }
          >
            <Text style={styles.detailsText}>
              {t.details}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={15}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          {statistics.map((stat) => (
            <TouchableOpacity
              key={stat.id}
              style={styles.statTouchable}
              activeOpacity={0.8}
              onPress={() =>
                router.push('/screens/StatisticsScreen' as any)
              }
            >
              <Card style={styles.statCard}>
                <View
                  style={[
                    styles.statIcon,
                    {
                      backgroundColor: stat.color + '15',
                    },
                  ]}
                >
                  <Ionicons
                    name={stat.icon}
                    size={24}
                    color={stat.color}
                  />
                </View>

                <Text style={styles.statNum}>
                  {visibleStatistics ? stat.value : '—'}
                </Text>

                <Text style={styles.statLabel}>
                  {stat.label}
                </Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t.awards}
          </Text>

          <View style={styles.awardsCounter}>
            <Text style={styles.awardsCounterText}>
              {visibleStatistics ? unlockedAwards : '—'} {t.of} {awards.length}
            </Text>
          </View>
        </View>

        <Card style={styles.awardsCard}>
          <View style={styles.awardsRow}>
            {awards.map((award) => (
              <TouchableOpacity
                key={award.id}
                style={styles.awardItem}
                activeOpacity={0.7}
                onPress={() =>
                  alert(
                    award.label,
                    award.unlocked
                      ? t.awardReceived
                      : award.description,
                    undefined,
                    {
                      type: award.unlocked
                        ? 'success'
                        : 'info',
                    }
                  )
                }
              >
                <View
                  style={[
                    styles.awardIcon,
                    {
                      backgroundColor: award.unlocked
                        ? award.color + '20'
                        : colors.background,
                    },
                  ]}
                >
                  <Ionicons
                    name={award.icon}
                    size={28}
                    color={
                      award.unlocked
                        ? award.color
                        : colors.textLight
                    }
                  />

                  {!award.unlocked && (
                    <View style={styles.awardLock}>
                      <Ionicons
                        name="lock-closed"
                        size={11}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </View>

                <Text
                  style={[
                    styles.awardLabel,
                    !award.unlocked && {
                      color: colors.textLight,
                    },
                  ]}
                >
                  {award.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.awardsDivider} />

          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              {t.progress}
            </Text>

            <Text style={styles.progressPercent}>
              {Math.round(
                (unlockedAwards / awards.length) * 100
              )}%
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${
                    (unlockedAwards / awards.length) * 100
                  }%`,
                },
              ]}
            />
          </View>
        </Card>

        <View style={styles.spacer} />

        <TouchableOpacity
          onPress={handleLogout}
          style={styles.logout}
          activeOpacity={0.75}
          disabled={isSaving}
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color={colors.error}
          />

          <Text style={styles.logoutText}>
            {t.logout}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={
          editVisible &&
          !!userId &&
          editUserIdRef.current === userId
        }
        animationType="slide"
        transparent
        onRequestClose={closeEditProfile}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : 'height'
          }
        >
          <View
            style={[
              styles.modalContent,
              {
                paddingBottom: Math.max(
                  insets.bottom,
                  24
                ),
              },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t.editProfile}
              </Text>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeEditProfile}
                disabled={isSaving}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={colors.textDark}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              <View style={styles.editAvatarSection}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleAvatarPress}
                  disabled={isSaving}
                >
                  <Image
                    source={
                      draftAvatar
                        ? { uri: draftAvatar }
                        : require('../../../assets/images/cat.jpg')
                    }
                    style={styles.editAvatar}
                  />

                  <View style={styles.editAvatarCamera}>
                    <Ionicons
                      name="camera"
                      size={17}
                      color={colors.onPrimary}
                    />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleAvatarPress}
                  disabled={isSaving}
                >
                  <Text style={styles.changeAvatarText}>
                    {t.changePhoto}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>
                {t.fullName}
              </Text>

              <TextInput
                style={styles.input}
                value={draftName}
                onChangeText={setDraftName}
                placeholder={t.namePlaceholder}
                placeholderTextColor={colors.textLight}
                autoCapitalize="words"
                maxLength={60}
                editable={!isSaving}
              />

              <Text style={styles.inputLabel}>
                {t.email}
              </Text>

              <View style={styles.contactInput}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.contactInputText}
                  value={draftEmail}
                  onChangeText={setDraftEmail}
                  placeholder="example@mail.kz"
                  placeholderTextColor={colors.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  editable={!isSaving}
                  maxLength={254}
                />
              </View>

              <Text style={styles.inputLabel}>
                {t.phone}
              </Text>

              <View style={styles.contactInput}>
                <Ionicons
                  name="call-outline"
                  size={20}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.contactInputText}
                  value={draftPhone}
                  onChangeText={handlePhoneChange}
                  placeholder="+7 (___) ___-__-__"
                  placeholderTextColor={colors.textLight}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  maxLength={18}
                  editable={!isSaving}
                />
              </View>

              <Text style={styles.inputLabel}>
                {t.district}
              </Text>

              <TouchableOpacity
                style={styles.districtSelect}
                onPress={() =>
                  setDistrictVisible(!districtVisible)
                }
                disabled={isSaving}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.primary}
                />

                <Text
                  style={[
                    styles.districtText,
                    !draftDistrict && {
                      color: colors.textLight,
                    },
                  ]}
                >
                  {draftDistrict
                    ? getDistrictName(draftDistrict)
                    : t.selectDistrict}
                </Text>

                <Ionicons
                  name={
                    districtVisible
                      ? 'chevron-up'
                      : 'chevron-down'
                  }
                  size={18}
                  color={colors.textGray}
                />
              </TouchableOpacity>

              {districtVisible && (
                <View style={styles.districtList}>
                  {districts.map((district) => {
                    const selected =
                      draftDistrict === district.ru ||
                      draftDistrict === district.kk ||
                      draftDistrict === district.en;

                    return (
                      <TouchableOpacity
                        key={district.ru}
                        style={[
                          styles.districtOption,
                          selected &&
                            styles.districtOptionActive,
                        ]}
                        disabled={isSaving}
                        onPress={() => {
                          setDraftDistrict(district.ru);
                          setDistrictVisible(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.districtOptionText,
                            selected && {
                              color: colors.primary,
                              fontWeight: '600',
                            },
                          ]}
                        >
                          {district[language]}
                        </Text>

                        {selected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color={colors.primary}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  isSaving && { opacity: 0.7 },
                ]}
                onPress={handleSaveProfile}
                disabled={isSaving}
                activeOpacity={0.8}
              >
                {isSaving ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.onPrimary}
                  />
                ) : (
                  <Ionicons
                    name="checkmark"
                    size={21}
                    color={colors.onPrimary}
                  />
                )}

                <Text style={styles.saveButtonText}>
                  {isSaving
                    ? t.saving
                    : t.save}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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

    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    headerIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.white,
    },

    scrollView: {
      flex: 1,
    },

    scroll: {
      flexGrow: 1,
      paddingHorizontal: spacing.md,
      paddingTop: 4,
    },

    userCard: {
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 26,
      paddingBottom: 22,
      marginBottom: 0,
    },

    avatarWrapper: {
      position: 'relative',
      marginBottom: 18,
    },

    avatarBorder: {
      width: 118,
      height: 118,
      borderRadius: 59,
      borderWidth: 2,
      borderColor: colors.primary + '35',
      padding: 4,
      alignItems: 'center',
      justifyContent: 'center',
    },

    avatar: {
      width: 106,
      height: 106,
      borderRadius: 53,
      backgroundColor: colors.background,
    },

    avatarCamera: {
      position: 'absolute',
      bottom: 2,
      right: 0,
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: colors.white,
    },

    name: {
      fontSize: 23,
      fontWeight: 'bold',
      color: colors.textDark,
      textAlign: 'center',
    },

    roleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      marginTop: 8,
    },

    role: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      textAlign: 'center',
      flexShrink: 1,
    },

    editProfileButton: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      backgroundColor: colors.primary + '12',
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: borderRadius.md,
      marginTop: 24,
    },

    editProfileButtonText: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.primary,
    },

    complaintsTouchable: {
      marginTop: 12,
    },

    complaintsCard: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 16,
      gap: 12,
      marginBottom: 0,
    },

    complaintsIcon: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor: colors.primary + '12',
      alignItems: 'center',
      justifyContent: 'center',
    },

    complaintsContent: {
      flex: 1,
    },

    complaintsTitle: {
      fontSize: fontSize.md,
      fontWeight: '600',
      color: colors.textDark,
    },

    complaintsDescription: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 4,
      lineHeight: 17,
    },

    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 28,
      marginBottom: 14,
      gap: 8,
    },

    sectionTitle: {
      flexShrink: 1,
      fontSize: 17,
      fontWeight: '700',
      color: colors.textDark,
    },

    detailsButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingVertical: 4,
    },

    detailsText: {
      fontSize: fontSize.xs,
      fontWeight: '600',
      color: colors.primary,
    },

    statsRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 10,
    },

    statTouchable: {
      flex: 1,
    },

    statCard: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      paddingVertical: 20,
      minHeight: 142,
      marginBottom: 0,
    },

    statIcon: {
      width: 44,
      height: 44,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },

    statNum: {
      fontSize: 27,
      fontWeight: 'bold',
      color: colors.textDark,
      textAlign: 'center',
    },

    statLabel: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      marginTop: 5,
      textAlign: 'center',
    },

    awardsCounter: {
      backgroundColor: colors.primary + '12',
      borderRadius: 20,
      paddingHorizontal: 11,
      paddingVertical: 5,
    },

    awardsCounterText: {
      fontSize: fontSize.xs,
      fontWeight: '600',
      color: colors.primary,
    },

    awardsCard: {
      paddingHorizontal: 16,
      paddingTop: 24,
      paddingBottom: 20,
      marginBottom: 0,
    },

    awardsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
    },

    awardItem: {
      flex: 1,
      alignItems: 'center',
      gap: 12,
    },

    awardIcon: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },

    awardLock: {
      position: 'absolute',
      bottom: -1,
      right: -1,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.textLight,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.white,
    },

    awardLabel: {
      fontSize: fontSize.xs,
      fontWeight: '500',
      color: colors.textDark,
      textAlign: 'center',
      lineHeight: 17,
    },

    awardsDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginTop: 22,
      marginBottom: 18,
    },

    progressHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },

    progressLabel: {
      fontSize: fontSize.xs,
      color: colors.textGray,
    },

    progressPercent: {
      fontSize: fontSize.sm,
      fontWeight: '700',
      color: colors.primary,
    },

    progressTrack: {
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.background,
      overflow: 'hidden',
    },

    progressFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: colors.primary,
    },

    spacer: {
      flex: 1,
      minHeight: 28,
    },

    logout: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      backgroundColor: colors.error + '12',
      paddingVertical: 17,
      paddingHorizontal: 16,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.error + '18',
      marginTop: 4,
    },

    logoutText: {
      color: colors.error,
      fontWeight: '600',
      fontSize: fontSize.md,
    },

    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      justifyContent: 'flex-end',
    },

    modalContent: {
      backgroundColor: colors.white,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: spacing.lg,
      paddingTop: 10,
      maxHeight: '90%',
    },

    modalHandle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      alignSelf: 'center',
      marginBottom: 16,
    },

    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.lg,
      gap: 8,
    },

    modalTitle: {
      flex: 1,
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.textDark,
    },

    closeButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },

    editAvatarSection: {
      alignItems: 'center',
      marginBottom: spacing.lg,
    },

    editAvatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.background,
    },

    editAvatarCamera: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: colors.white,
    },

    changeAvatarText: {
      fontSize: fontSize.sm,
      fontWeight: '600',
      color: colors.primary,
      marginTop: 12,
    },

    inputLabel: {
      fontSize: fontSize.sm,
      fontWeight: '500',
      color: colors.textGray,
      marginBottom: 8,
      marginTop: spacing.md,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingHorizontal: 14,
      paddingVertical: 14,
      fontSize: fontSize.md,
      color: colors.textDark,
      backgroundColor: colors.white,
    },

    contactInput: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingHorizontal: 14,
      minHeight: 52,
      backgroundColor: colors.white,
    },

    contactInputText: {
      flex: 1,
      fontSize: fontSize.sm,
      color: colors.textDark,
      paddingVertical: 14,
    },

    districtSelect: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingHorizontal: 14,
      paddingVertical: 15,
    },

    districtText: {
      flex: 1,
      fontSize: fontSize.sm,
      color: colors.textDark,
    },

    districtList: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      marginTop: 8,
      overflow: 'hidden',
    },

    districtOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 13,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },

    districtOptionActive: {
      backgroundColor: colors.primary + '10',
    },

    districtOptionText: {
      fontSize: fontSize.sm,
      color: colors.textDark,
    },

    saveButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: borderRadius.md,
      paddingVertical: 15,
      marginTop: 24,
      marginBottom: 8,
    },

    saveButtonText: {
      fontSize: fontSize.md,
      fontWeight: '600',
      color: colors.onPrimary,
    },
  });
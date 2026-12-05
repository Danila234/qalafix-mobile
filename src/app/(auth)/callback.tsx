import Button from '@/components/Button';
import { useAuth } from '@/context/AuthContext';
import { handleAuthLink } from '@/services/authLinks';
import {
    useSettings,
    type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const translations = {
  ru: {
    loading: 'Подтверждаем аккаунт',
    loadingDescription:
      'Пожалуйста, подождите немного...',
    loadingProfile: 'Загружаем профиль',
    loadingProfileDescription:
      'Подготавливаем ваш аккаунт к работе в QalaFix.',
    success: 'Почта подтверждена!',
    successDescription:
      'Ваш аккаунт успешно активирован. Добро пожаловать в QalaFix!',
    error: 'Не удалось подтвердить почту',
    errorDescription:
      'Возможно, ссылка недействительна или срок её действия истёк.',
    expiredDescription:
      'Срок действия ссылки истёк. Запросите новое письмо подтверждения.',
    profileError: 'Не удалось загрузить профиль',
    profileErrorDescription:
      'Ваша почта подтверждена, но загрузить профиль не удалось. Попробуйте войти снова.',
    networkError:
      'Проверьте интернет-соединение и попробуйте снова.',
    recoveryActive:
      'Сначала завершите восстановление пароля.',
    continue: 'Продолжить',
    login: 'Перейти ко входу',
    retry: 'Повторить',
    recovery: 'Восстановить пароль',
  },

  kk: {
    loading: 'Аккаунтты растап жатырмыз',
    loadingDescription:
      'Сәл күте тұрыңыз...',
    loadingProfile: 'Профиль жүктелуде',
    loadingProfileDescription:
      'Аккаунтыңызды QalaFix жүйесінде жұмыс істеуге дайындап жатырмыз.',
    success: 'Пошта расталды!',
    successDescription:
      'Аккаунтыңыз сәтті белсендірілді. QalaFix-ке қош келдіңіз!',
    error: 'Поштаны растау мүмкін болмады',
    errorDescription:
      'Сілтеме жарамсыз немесе оның мерзімі аяқталған болуы мүмкін.',
    expiredDescription:
      'Сілтеменің жарамдылық мерзімі аяқталды. Жаңа растау хатын сұраңыз.',
    profileError:
      'Профильді жүктеу мүмкін болмады',
    profileErrorDescription:
      'Поштаңыз расталды, бірақ профиль жүктелмеді. Қайта кіріп көріңіз.',
    networkError:
      'Интернет байланысын тексеріп, қайталап көріңіз.',
    recoveryActive:
      'Алдымен құпия сөзді қалпына келтіруді аяқтаңыз.',
    continue: 'Жалғастыру',
    login: 'Кіру бетіне өту',
    retry: 'Қайталау',
    recovery: 'Құпия сөзді қалпына келтіру',
  },

  en: {
    loading: 'Confirming your account',
    loadingDescription:
      'Please wait a moment...',
    loadingProfile: 'Loading your profile',
    loadingProfileDescription:
      'Preparing your account for QalaFix.',
    success: 'Email confirmed!',
    successDescription:
      'Your account has been activated successfully. Welcome to QalaFix!',
    error: 'Unable to confirm email',
    errorDescription:
      'The link may be invalid or expired.',
    expiredDescription:
      'The link has expired. Request a new confirmation email.',
    profileError: 'Unable to load your profile',
    profileErrorDescription:
      'Your email is confirmed, but your profile could not be loaded. Please sign in again.',
    networkError:
      'Check your internet connection and try again.',
    recoveryActive:
      'Complete password recovery first.',
    continue: 'Continue',
    login: 'Go to sign in',
    retry: 'Try again',
    recovery: 'Recover password',
  },
};

type ScreenStatus =
  | 'loading'
  | 'profile'
  | 'success'
  | 'error';

type ErrorType =
  | 'invalid'
  | 'expired'
  | 'network'
  | 'profile'
  | 'recovery';

function getErrorType(
  error: unknown
): ErrorType {
  const details =
    typeof error === 'object' && error !== null
      ? (error as {
          code?: string;
          message?: string;
        })
      : {
          message: String(error),
        };

  const code =
    details.code?.toLowerCase() ?? '';

  const message =
    details.message?.toLowerCase() ?? '';

  if (
    code === 'otp_expired' ||
    code === 'flow_state_expired' ||
    message.includes('expired')
  ) {
    return 'expired';
  }

  if (
    message.includes('network') ||
    message.includes('failed to fetch') ||
    message.includes('timeout')
  ) {
    return 'network';
  }

  return 'invalid';
}

export default function AuthCallback() {
  const router = useRouter();
  const url = Linking.useURL();

  const {
    user,
    isLoading,
    isRecoveringPassword,
    logout,
  } = useAuth();

  const { colors, language } =
    useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [status, setStatus] =
    useState<ScreenStatus>('loading');

  const [errorType, setErrorType] =
    useState<ErrorType>('invalid');

  const [confirmedUserId, setConfirmedUserId] =
    useState<string | null>(null);

  const [retryCount, setRetryCount] =
    useState(0);

  const [leaving, setLeaving] =
    useState(false);

  const processedUrl = useRef<string | null>(
    null
  );

  const processingRef = useRef(false);

  const mountedRef = useRef(true);

  const recoveryRef = useRef(
    isRecoveringPassword
  );

  const leavingRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    recoveryRef.current =
      isRecoveringPassword;
  }, [isRecoveringPassword]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (isRecoveringPassword) {
      setErrorType('recovery');
      setStatus('error');
      return;
    }

    if (
      !url ||
      processedUrl.current === url ||
      processingRef.current
    ) {
      return;
    }

    processedUrl.current = url;
    processingRef.current = true;

    setStatus('loading');
    setConfirmedUserId(null);

    const confirmAccount = async () => {
      try {
        const session = await handleAuthLink(
          url,
          'signup'
        );

        if (!mountedRef.current) {
          return;
        }

        if (recoveryRef.current) {
          setErrorType('recovery');
          setStatus('error');
          return;
        }

        setConfirmedUserId(
          session.user.id
        );

        setStatus('profile');
      } catch (error) {
        if (!mountedRef.current) {
          return;
        }

        setErrorType(
          getErrorType(error)
        );

        setStatus('error');
      } finally {
        processingRef.current = false;
      }
    };

    confirmAccount();
  }, [
    url,
    retryCount,
    isLoading,
    isRecoveringPassword,
  ]);

  useEffect(() => {
    if (
      url ||
      isLoading ||
      status !== 'loading'
    ) {
      return;
    }

    const timer = setTimeout(() => {
      if (!processingRef.current) {
        setErrorType('invalid');
        setStatus('error');
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [
    url,
    isLoading,
    status,
  ]);

  useEffect(() => {
    if (
      status !== 'profile' ||
      !confirmedUserId ||
      isLoading ||
      isRecoveringPassword
    ) {
      return;
    }

    if (user?.id === confirmedUserId) {
      setStatus('success');
    }
  }, [
    status,
    confirmedUserId,
    user?.id,
    isLoading,
    isRecoveringPassword,
  ]);

  useEffect(() => {
    if (
      status !== 'profile' ||
      !confirmedUserId
    ) {
      return;
    }

    const timer = setTimeout(() => {
      setErrorType('profile');
      setStatus('error');
    }, 20000);

    return () => clearTimeout(timer);
  }, [
    status,
    confirmedUserId,
  ]);

  const handleRetry = () => {
    if (
      processingRef.current ||
      !url ||
      isRecoveringPassword
    ) {
      return;
    }

    processedUrl.current = null;

    setConfirmedUserId(null);
    setStatus('loading');

    setRetryCount(
      (previous) => previous + 1
    );
  };

  const handleContinue = async () => {
    if (
      leavingRef.current ||
      isLoading
    ) {
      return;
    }

    if (isRecoveringPassword) {
      router.replace(
        '/reset-password' as any
      );
      return;
    }

    if (
      status === 'success' &&
      confirmedUserId &&
      user?.id === confirmedUserId
    ) {
      router.replace('/(tabs)' as any);
      return;
    }

    if (
      status === 'error' &&
      errorType === 'network' &&
      url
    ) {
      handleRetry();
      return;
    }

    leavingRef.current = true;
    setLeaving(true);

    try {
      if (
        confirmedUserId &&
        user?.id === confirmedUserId
      ) {
        router.replace('/(tabs)' as any);
        return;
      }

      if (confirmedUserId) {
        await logout();
      } else if (user) {
        router.replace('/(tabs)' as any);
        return;
      }

      router.replace(
        '/screens/LoginScreen' as any
      );
    } catch {
      setErrorType('network');
      setStatus('error');
    } finally {
      leavingRef.current = false;

      if (mountedRef.current) {
        setLeaving(false);
      }
    }
  };

  const isProcessing =
    status === 'loading' ||
    status === 'profile';

  const iconColor =
    status === 'success'
      ? colors.success
      : status === 'error'
        ? colors.error
        : colors.primary;

  const title =
    status === 'loading'
      ? t.loading
      : status === 'profile'
        ? t.loadingProfile
        : status === 'success'
          ? t.success
          : errorType === 'profile'
            ? t.profileError
            : t.error;

  const description =
    status === 'loading'
      ? t.loadingDescription
      : status === 'profile'
        ? t.loadingProfileDescription
        : status === 'success'
          ? t.successDescription
          : errorType === 'expired'
            ? t.expiredDescription
            : errorType === 'network'
              ? t.networkError
              : errorType === 'profile'
                ? t.profileErrorDescription
                : errorType === 'recovery'
                  ? t.recoveryActive
                  : t.errorDescription;

  const buttonTitle =
    isRecoveringPassword
      ? t.recovery
      : status === 'success'
        ? t.continue
        : errorType === 'network' && url
          ? t.retry
          : user && !confirmedUserId
            ? t.continue
            : t.login;

  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Ionicons
          name="location"
          size={26}
          color={colors.primary}
        />

        <Text style={styles.brandText}>
          QalaFix
        </Text>
      </View>

      <View style={styles.content}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor:
                iconColor + '20',
            },
          ]}
        >
          {isProcessing ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
            />
          ) : (
            <Ionicons
              name={
                status === 'success'
                  ? 'checkmark-circle-outline'
                  : 'alert-circle-outline'
              }
              size={64}
              color={iconColor}
            />
          )}
        </View>

        <Text style={styles.title}>
          {title}
        </Text>

        <Text style={styles.description}>
          {description}
        </Text>

        {!isProcessing && (
          <View style={styles.button}>
            <Button
              title={buttonTitle}
              onPress={handleContinue}
              loading={leaving}
              disabled={
                leaving || isLoading
              }
            />
          </View>
        )}
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 24,
      justifyContent: 'center',
    },

    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginBottom: 32,
    },

    brandText: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.primary,
    },

    content: {
      backgroundColor: colors.white,
      borderRadius: 28,
      padding: 28,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },

    iconBox: {
      width: 112,
      height: 112,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },

    title: {
      fontSize: 25,
      fontWeight: '800',
      color: colors.textDark,
      textAlign: 'center',
      marginBottom: 12,
    },

    description: {
      fontSize: 15,
      lineHeight: 23,
      color: colors.textGray,
      textAlign: 'center',
    },

    button: {
      width: '100%',
      marginTop: 28,
    },
  });
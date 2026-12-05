import Button from '@/components/Button';
import Input from '@/components/Input';
import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import {
  fontSize,
  spacing,
  useSettings,
  type ThemeColors,
} from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    title: 'С возвращением',
    subtitle:
      'Войдите, чтобы продолжить сообщать о городских проблемах',
    email: 'Электронная почта',
    password: 'Пароль',
    login: 'Войти',
    noAccount: 'Нет аккаунта?',
    register: 'Зарегистрироваться',
    errorTitle: 'Ошибка входа',
    errorMessage:
      'Не удалось войти в аккаунт. Попробуйте снова.',
    validationTitle: 'Проверьте данные',
    emailRequired: 'Введите электронную почту.',
    invalidEmail:
      'Введите корректный адрес электронной почты.',
    passwordRequired: 'Введите пароль.',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',
    forgotPassword: 'Забыли пароль?',
    invalidCredentials:
      'Неверная электронная почта или пароль. Проверьте введённые данные.',
    emailNotConfirmedTitle: 'Почта не подтверждена',
    emailNotConfirmedMessage:
      'Для входа в аккаунт необходимо подтвердить электронную почту. Введите восьмизначный код из письма или запросите новый код.',
    verifyEmail: 'Подтвердить почту',
    cancel: 'Отмена',
    rateLimit:
      'Слишком много попыток. Подождите немного и попробуйте снова.',
    networkError:
      'Не удалось подключиться к серверу. Проверьте интернет-соединение.',
    loginDisabled:
      'Вход временно недоступен.',
    recoveryTitle: 'Восстановление пароля',
    recoveryConfirm:
      'Отправить восьмизначный код восстановления пароля на указанную электронную почту?',
    recoveryEmailRequired:
      'Введите электронную почту вашего аккаунта, чтобы восстановить пароль.',
    sendRecovery: 'Отправить код',
    recoveryError:
      'Не удалось отправить код восстановления. Попробуйте позже.',
    recoveryActive:
      'Завершите восстановление пароля перед входом в аккаунт.',
    requestError: 'Ошибка отправки',
    sending: 'Отправка...',
  },
  kk: {
    title: 'Қайта қош келдіңіз',
    subtitle:
      'Қалалық мәселелер туралы хабарлауды жалғастыру үшін аккаунтыңызға кіріңіз',
    email: 'Электрондық пошта',
    password: 'Құпия сөз',
    login: 'Кіру',
    noAccount: 'Аккаунтыңыз жоқ па?',
    register: 'Тіркелу',
    errorTitle: 'Кіру қатесі',
    errorMessage:
      'Аккаунтқа кіру мүмкін болмады. Қайталап көріңіз.',
    validationTitle: 'Деректерді тексеріңіз',
    emailRequired:
      'Электрондық поштаңызды енгізіңіз.',
    invalidEmail:
      'Электрондық пошта мекенжайын дұрыс енгізіңіз.',
    passwordRequired: 'Құпия сөзді енгізіңіз.',
    showPassword: 'Құпия сөзді көрсету',
    hidePassword: 'Құпия сөзді жасыру',
    forgotPassword: 'Құпия сөзді ұмыттыңыз ба?',
    invalidCredentials:
      'Электрондық пошта немесе құпия сөз қате. Енгізілген деректерді тексеріңіз.',
    emailNotConfirmedTitle: 'Пошта расталмаған',
    emailNotConfirmedMessage:
      'Аккаунтқа кіру үшін электрондық поштаңызды растаңыз. Хаттағы сегіз таңбалы кодты енгізіңіз немесе жаңа код сұраңыз.',
    verifyEmail: 'Поштаны растау',
    cancel: 'Бас тарту',
    rateLimit:
      'Әрекеттер тым көп. Біраз күтіп, қайталап көріңіз.',
    networkError:
      'Серверге қосылу мүмкін болмады. Интернет байланысын тексеріңіз.',
    loginDisabled:
      'Кіру уақытша қолжетімсіз.',
    recoveryTitle: 'Құпия сөзді қалпына келтіру',
    recoveryConfirm:
      'Көрсетілген электрондық поштаға құпия сөзді қалпына келтіру үшін сегіз таңбалы код жіберу керек пе?',
    recoveryEmailRequired:
      'Құпия сөзді қалпына келтіру үшін аккаунтыңыздың электрондық поштасын енгізіңіз.',
    sendRecovery: 'Кодты жіберу',
    recoveryError:
      'Қалпына келтіру кодын жіберу мүмкін болмады. Кейінірек қайталап көріңіз.',
    recoveryActive:
      'Аккаунтқа кірмес бұрын құпия сөзді қалпына келтіруді аяқтаңыз.',
    requestError: 'Жіберу қатесі',
    sending: 'Жіберілуде...',
  },
  en: {
    title: 'Welcome back',
    subtitle:
      'Sign in to continue reporting city issues',
    email: 'Email address',
    password: 'Password',
    login: 'Sign in',
    noAccount: "Don't have an account?",
    register: 'Sign up',
    errorTitle: 'Sign-in error',
    errorMessage:
      'Unable to sign in to your account. Please try again.',
    validationTitle: 'Check your details',
    emailRequired: 'Enter your email address.',
    invalidEmail: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    forgotPassword: 'Forgot password?',
    invalidCredentials:
      'Incorrect email address or password. Check your details.',
    emailNotConfirmedTitle: 'Email not confirmed',
    emailNotConfirmedMessage:
      'Verify your email address to sign in. Enter the eight-digit code from your email or request a new code.',
    verifyEmail: 'Verify email',
    cancel: 'Cancel',
    rateLimit:
      'Too many attempts. Please wait and try again.',
    networkError:
      'Unable to connect to the server. Check your internet connection.',
    loginDisabled:
      'Sign-in is temporarily unavailable.',
    recoveryTitle: 'Password recovery',
    recoveryConfirm:
      'Send an eight-digit password recovery code to the specified email address?',
    recoveryEmailRequired:
      'Enter your account email address to recover your password.',
    sendRecovery: 'Send code',
    recoveryError:
      'Unable to send the recovery code. Please try again later.',
    recoveryActive:
      'Complete password recovery before signing in.',
    requestError: 'Request error',
    sending: 'Sending...',
  },
};

type RequestType = 'login' | 'recovery' | null;

function getErrorDetails(error: unknown) {
  if (typeof error === 'object' && error !== null) {
    const value = error as {
      code?: string;
      message?: string;
      status?: number;
    };

    return {
      code: value.code ?? '',
      message: value.message ?? '',
      status: value.status ?? 0,
    };
  }

  return {
    code: '',
    message: String(error),
    status: 0,
  };
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function LoginScreen() {
  const router = useRouter();

  const insets = useSafeAreaInsets();

  const {
    login,
    resetPassword,
    isRecoveringPassword,
  } = useAuth();

  const { alert } = useQalaAlert();

  const { colors, language } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [activeRequest, setActiveRequest] =
    useState<RequestType>(null);

  const submittingRef = useRef(false);

  const loading = activeRequest !== null;

  const startRequest = (
    request: Exclude<RequestType, null>
  ) => {
    if (submittingRef.current) {
      return false;
    }

    submittingRef.current = true;

    setActiveRequest(request);

    return true;
  };

  const finishRequest = () => {
    submittingRef.current = false;

    setActiveRequest(null);
  };

  const showValidationError = (
    message: string
  ) => {
    alert(
      t.validationTitle,
      message,
      undefined,
      {
        type: 'warning',
      }
    );
  };

  const getLocalizedError = (
    error: unknown,
    fallback: string
  ) => {
    const details = getErrorDetails(error);

    const message =
      details.message.toLowerCase();

    if (
      details.status === 429 ||
      details.code ===
        'over_email_send_rate_limit' ||
      details.code ===
        'over_request_rate_limit' ||
      message.includes('rate limit')
    ) {
      return t.rateLimit;
    }

    if (
      details.code === 'invalid_credentials' ||
      message.includes('invalid login credentials')
    ) {
      return t.invalidCredentials;
    }

    if (
      details.code === 'email_address_invalid' ||
      details.message === 'INVALID_EMAIL' ||
      (
        details.code === 'validation_failed' &&
        message.includes('email')
      )
    ) {
      return t.invalidEmail;
    }

    if (
      details.message === 'EMPTY_EMAIL'
    ) {
      return t.emailRequired;
    }

    if (
      details.message === 'PASSWORD_RECOVERY_ACTIVE'
    ) {
      return t.recoveryActive;
    }

    if (
      details.code === 'email_provider_disabled'
    ) {
      return t.loginDisabled;
    }

    if (
      message.includes('network') ||
      message.includes('failed to fetch') ||
      message.includes('timeout')
    ) {
      return t.networkError;
    }

    return fallback;
  };

  const goToVerifyEmail = (
    targetEmail: string
  ) => {
    if (
      submittingRef.current ||
      isRecoveringPassword
    ) {
      return;
    }

    const normalizedEmail =
      targetEmail.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      showValidationError(t.invalidEmail);

      return;
    }

    Keyboard.dismiss();

    setPassword('');
    setShowPassword(false);

    router.replace({
      pathname: '/screens/VerifyEmailScreen',
      params: {
        email: normalizedEmail,
      },
    });
  };

  const handleSendRecoveryEmail = async (
    targetEmail: string
  ) => {
    if (isRecoveringPassword) {
      showValidationError(t.recoveryActive);

      return;
    }

    const normalizedEmail =
      targetEmail.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      showValidationError(t.invalidEmail);

      return;
    }

    if (!startRequest('recovery')) {
      return;
    }

    Keyboard.dismiss();

    let recoveryRequested = false;

    try {
      await resetPassword(normalizedEmail);

      setPassword('');
      setShowPassword(false);

      recoveryRequested = true;
    } catch (error) {
      alert(
        t.requestError,
        getLocalizedError(
          error,
          t.recoveryError
        ),
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      finishRequest();
    }

    if (recoveryRequested) {
      router.replace({
        pathname: '/screens/VerifyRecoveryScreen',
        params: {
          email: normalizedEmail,
        },
      });
    }
  };

  const handleForgotPassword = () => {
    if (submittingRef.current) {
      return;
    }

    if (isRecoveringPassword) {
      showValidationError(
        t.recoveryActive
      );

      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail) {
      showValidationError(
        t.recoveryEmailRequired
      );

      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      showValidationError(
        t.invalidEmail
      );

      return;
    }

    Keyboard.dismiss();

    alert(
      t.recoveryTitle,
      `${t.recoveryConfirm}\n\n${normalizedEmail}`,
      [
        {
          text: t.sendRecovery,
          onPress: () =>
            handleSendRecoveryEmail(
              normalizedEmail
            ),
        },
        {
          text: t.cancel,
          style: 'cancel',
        },
      ],
      {
        type: 'confirm',
        cancelable: false,
      }
    );
  };

  const handleLogin = async () => {
    if (submittingRef.current) {
      return;
    }

    if (isRecoveringPassword) {
      showValidationError(
        t.recoveryActive
      );

      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail) {
      showValidationError(
        t.emailRequired
      );

      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      showValidationError(
        t.invalidEmail
      );

      return;
    }

    if (!password) {
      showValidationError(
        t.passwordRequired
      );

      return;
    }

    Keyboard.dismiss();

    if (!startRequest('login')) {
      return;
    }

    try {
      await login(
        normalizedEmail,
        password
      );

      setPassword('');
      setShowPassword(false);

      router.replace('/(tabs)');
    } catch (error) {
      const details =
        getErrorDetails(error);

      const message =
        details.message.toLowerCase();

      if (
        details.code === 'email_not_confirmed' ||
        details.message ===
          'EMAIL_CONFIRMATION_REQUIRED' ||
        message.includes('email not confirmed')
      ) {
        setPassword('');
        setShowPassword(false);

        alert(
          t.emailNotConfirmedTitle,
          t.emailNotConfirmedMessage,
          [
            {
              text: t.verifyEmail,
              onPress: () =>
                goToVerifyEmail(
                  normalizedEmail
                ),
            },
            {
              text: t.cancel,
              style: 'cancel',
            },
          ],
          {
            type: 'warning',
            cancelable: false,
          }
        );

        return;
      }

      console.error(
        'Ошибка входа:',
        details.code || details.status
      );

      alert(
        t.errorTitle,
        getLocalizedError(
          error,
          t.errorMessage
        ),
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      finishRequest();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 24,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoRow}>
          <View style={styles.logoIcon}>
            <Ionicons
              name="location"
              size={20}
              color={colors.onPrimary}
            />
          </View>

          <Text style={styles.logoText}>
            QalaFix
          </Text>
        </View>

        <Text style={styles.title}>
          {t.title}
        </Text>

        <Text style={styles.subtitle}>
          {t.subtitle}
        </Text>

        <View style={styles.form}>
          <Input
            label={t.email}
            placeholder="arman.karimov@mail.ru"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            editable={
              !loading &&
              !isRecoveringPassword
            }
            maxLength={254}
          />

          <Input
            label={t.password}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            editable={
              !loading &&
              !isRecoveringPassword
            }
            onSubmitEditing={handleLogin}
            returnKeyType="go"
          />

          <View style={styles.passwordOptions}>
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() =>
                setShowPassword(
                  (previous) => !previous
                )
              }
              disabled={
                loading ||
                isRecoveringPassword
              }
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={
                showPassword
                  ? t.hidePassword
                  : t.showPassword
              }
            >
              <Ionicons
                name={
                  showPassword
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={19}
                color={colors.primary}
              />

              <Text
                style={styles.passwordToggleText}
              >
                {showPassword
                  ? t.hidePassword
                  : t.showPassword}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={handleForgotPassword}
              disabled={
                loading ||
                isRecoveringPassword
              }
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t.forgotPassword}
            >
              <Text
                style={styles.forgotPasswordText}
              >
                {activeRequest === 'recovery'
                  ? t.sending
                  : t.forgotPassword}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Button
          title={t.login}
          onPress={handleLogin}
          loading={activeRequest === 'login'}
          disabled={
            loading ||
            isRecoveringPassword
          }
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {t.noAccount}{' '}
          </Text>

          <TouchableOpacity
            onPress={() => {
              if (
                submittingRef.current ||
                isRecoveringPassword
              ) {
                return;
              }

              Keyboard.dismiss();

              router.push(
                '/screens/RegisterScreen'
              );
            }}
            disabled={
              loading ||
              isRecoveringPassword
            }
            accessibilityRole="button"
            accessibilityLabel={t.register}
          >
            <Text style={styles.footerLink}>
              {t.register}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },

    scroll: {
      paddingHorizontal: spacing.lg,
      flexGrow: 1,
    },

    logoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: spacing.xl,
    },

    logoIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    logoText: {
      fontSize: fontSize.lg,
      fontWeight: 'bold',
      color: colors.primary,
    },

    title: {
      fontSize: 30,
      fontWeight: 'bold',
      color: colors.textDark,
      marginBottom: spacing.sm,
    },

    subtitle: {
      fontSize: fontSize.sm,
      color: colors.textGray,
      marginBottom: spacing.xl,
      lineHeight: 20,
    },

    form: {
      marginBottom: spacing.md,
    },

    passwordOptions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginTop: 2,
      marginBottom: 12,
    },

    passwordToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      minHeight: 32,
    },

    passwordToggleText: {
      fontSize: fontSize.xs,
      fontWeight: '600',
      color: colors.primary,
    },

    forgotPasswordButton: {
      minHeight: 32,
      justifyContent: 'center',
    },

    forgotPasswordText: {
      fontSize: fontSize.xs,
      fontWeight: '600',
      color: colors.primary,
    },

    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.lg,
      rowGap: 4,
    },

    footerText: {
      fontSize: fontSize.sm,
      color: colors.textGray,
    },

    footerLink: {
      fontSize: fontSize.sm,
      color: colors.primary,
      fontWeight: '600',
    },
  });
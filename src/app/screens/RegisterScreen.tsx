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
    back: 'Назад',
    title: 'Создать аккаунт',
    subtitle:
      'Присоединяйтесь к QalaFix и помогите улучшить ваш район',
    name: 'Имя и фамилия',
    namePlaceholder: 'Арман Каримов',
    email: 'Электронная почта',
    password: 'Пароль',
    passwordPlaceholder: 'Придумайте надёжный пароль',
    register: 'Зарегистрироваться',
    hasAccount: 'Уже есть аккаунт?',
    login: 'Войти',
    errorTitle: 'Ошибка регистрации',
    errorMessage:
      'Не удалось создать аккаунт. Попробуйте снова.',
    validationTitle: 'Проверьте данные',
    nameRequired: 'Введите ваше имя и фамилию.',
    emailRequired: 'Введите электронную почту.',
    invalidEmail:
      'Введите корректный адрес электронной почты.',
    passwordRequired: 'Введите пароль.',
    passwordTooShort:
      'Пароль должен содержать не менее 8 символов.',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',
    passwordHint: 'Минимум 8 символов',
    strength: 'Надёжность пароля',
    weak: 'Слабый',
    medium: 'Средний',
    strong: 'Хороший',
    veryStrong: 'Высокий',
    accountExists:
      'Аккаунт с этой электронной почтой уже существует. Попробуйте войти.',
    rateLimit:
      'Слишком много попыток. Подождите немного и попробуйте снова.',
    networkError:
      'Не удалось подключиться к серверу. Проверьте интернет-соединение.',
    signupDisabled:
      'Регистрация временно недоступна.',
    weakPassword:
      'Выберите более надёжный пароль.',
    successTitle: 'Аккаунт создан!',
    successMessage:
      'Добро пожаловать в QalaFix! Теперь вы можете создавать обращения и помогать своему городу.',
    start: 'Начать',
  },
  kk: {
    back: 'Артқа',
    title: 'Аккаунт жасау',
    subtitle:
      'QalaFix-ке қосылып, ауданыңызды жақсартуға көмектесіңіз',
    name: 'Аты-жөні',
    namePlaceholder: 'Арман Кәрімов',
    email: 'Электрондық пошта',
    password: 'Құпия сөз',
    passwordPlaceholder: 'Сенімді құпия сөз ойлап табыңыз',
    register: 'Тіркелу',
    hasAccount: 'Аккаунтыңыз бар ма?',
    login: 'Кіру',
    errorTitle: 'Тіркелу қатесі',
    errorMessage:
      'Аккаунт жасау мүмкін болмады. Қайталап көріңіз.',
    validationTitle: 'Деректерді тексеріңіз',
    nameRequired: 'Аты-жөніңізді енгізіңіз.',
    emailRequired: 'Электрондық поштаңызды енгізіңіз.',
    invalidEmail:
      'Электрондық пошта мекенжайын дұрыс енгізіңіз.',
    passwordRequired: 'Құпия сөзді енгізіңіз.',
    passwordTooShort:
      'Құпия сөз кемінде 8 таңбадан тұруы керек.',
    showPassword: 'Құпия сөзді көрсету',
    hidePassword: 'Құпия сөзді жасыру',
    passwordHint: 'Кемінде 8 таңба',
    strength: 'Құпия сөздің сенімділігі',
    weak: 'Әлсіз',
    medium: 'Орташа',
    strong: 'Жақсы',
    veryStrong: 'Жоғары',
    accountExists:
      'Бұл электрондық поштаға тіркелген аккаунт бар. Кіруге тырысыңыз.',
    rateLimit:
      'Әрекеттер тым көп. Біраз күтіп, қайталап көріңіз.',
    networkError:
      'Серверге қосылу мүмкін болмады. Интернет байланысын тексеріңіз.',
    signupDisabled:
      'Тіркелу уақытша қолжетімсіз.',
    weakPassword:
      'Сенімдірек құпия сөз таңдаңыз.',
    successTitle: 'Аккаунт жасалды!',
    successMessage:
      'QalaFix-ке қош келдіңіз! Енді өтініштер жасап, қалаңызға көмектесе аласыз.',
    start: 'Бастау',
  },
  en: {
    back: 'Back',
    title: 'Create an account',
    subtitle:
      'Join QalaFix and help improve your neighborhood',
    name: 'Full name',
    namePlaceholder: 'Arman Karimov',
    email: 'Email address',
    password: 'Password',
    passwordPlaceholder: 'Create a strong password',
    register: 'Sign up',
    hasAccount: 'Already have an account?',
    login: 'Sign in',
    errorTitle: 'Registration error',
    errorMessage:
      'Unable to create an account. Please try again.',
    validationTitle: 'Check your details',
    nameRequired: 'Enter your full name.',
    emailRequired: 'Enter your email address.',
    invalidEmail: 'Enter a valid email address.',
    passwordRequired: 'Enter a password.',
    passwordTooShort:
      'Your password must contain at least 8 characters.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    passwordHint: 'At least 8 characters',
    strength: 'Password strength',
    weak: 'Weak',
    medium: 'Medium',
    strong: 'Good',
    veryStrong: 'High',
    accountExists:
      'An account with this email already exists. Try signing in.',
    rateLimit:
      'Too many attempts. Please wait and try again.',
    networkError:
      'Unable to connect to the server. Check your internet connection.',
    signupDisabled:
      'Registration is temporarily unavailable.',
    weakPassword:
      'Please choose a stronger password.',
    successTitle: 'Account created!',
    successMessage:
      'Welcome to QalaFix! You can now create reports and help improve your city.',
    start: 'Get started',
  },
};

function getPasswordStrength(password: string) {
  if (!password) {
    return 0;
  }

  if (password.length < 8) {
    return 1;
  }

  let score = 2;

  if (password.length >= 12) {
    score += 1;
  }

  if (
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^a-zA-Z0-9\s]/.test(password)
  ) {
    score += 1;
  }

  return Math.min(score, 4);
}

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

export default function RegisterScreen() {
  const router = useRouter();

  const insets = useSafeAreaInsets();

  const { register } = useAuth();

  const { alert } = useQalaAlert();

  const { colors, language } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [name, setName] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const submittingRef = useRef(false);

  const passwordStrength = useMemo(
    () => getPasswordStrength(password),
    [password]
  );

  const strengthColors = [
    colors.border,
    colors.error,
    colors.warning,
    colors.primary,
    colors.success,
  ];

  const strengthLabels = [
    '',
    t.weak,
    t.medium,
    t.strong,
    t.veryStrong,
  ];

  const strengthColor =
    strengthColors[passwordStrength];

  const goToLogin = () => {
    if (submittingRef.current) {
      return;
    }

    Keyboard.dismiss();

    router.replace('/screens/LoginScreen');
  };

  const goToVerifyEmail = (
    normalizedEmail: string
  ) => {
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

  const handleRegister = async () => {
    if (submittingRef.current) {
      return;
    }

    const normalizedName = name.trim();

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedName) {
      showValidationError(t.nameRequired);
      return;
    }

    if (!normalizedEmail) {
      showValidationError(t.emailRequired);
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      showValidationError(t.invalidEmail);
      return;
    }

    if (!password) {
      showValidationError(t.passwordRequired);
      return;
    }

    if (password.length < 8) {
      showValidationError(t.passwordTooShort);
      return;
    }

    Keyboard.dismiss();

    submittingRef.current = true;

    setLoading(true);

    try {
      await register(
        normalizedName,
        normalizedEmail,
        password
      );

      setPassword('');
      setShowPassword(false);

      alert(
        t.successTitle,
        t.successMessage,
        [
          {
            text: t.start,
            onPress: () => {
              router.replace('/(tabs)');
            },
          },
        ],
        {
          type: 'success',
          cancelable: false,
        }
      );
    } catch (error) {
      const details = getErrorDetails(error);

      const message =
        details.message.toLowerCase();

      if (
        details.message ===
        'EMAIL_CONFIRMATION_REQUIRED'
      ) {
        goToVerifyEmail(normalizedEmail);

        return;
      }

      let errorMessage = t.errorMessage;

      if (
        details.code === 'user_already_exists' ||
        details.code === 'email_exists' ||
        message.includes('already registered')
      ) {
        errorMessage = t.accountExists;
      } else if (
        details.status === 429 ||
        details.code ===
          'over_email_send_rate_limit' ||
        details.code ===
          'over_request_rate_limit' ||
        message.includes('rate limit')
      ) {
        errorMessage = t.rateLimit;
      } else if (
        details.code === 'weak_password'
      ) {
        errorMessage = t.weakPassword;
      } else if (
        details.message === 'PASSWORD_TOO_SHORT'
      ) {
        errorMessage = t.passwordTooShort;
      } else if (
        details.message === 'INVALID_EMAIL' ||
        details.code === 'email_address_invalid' ||
        (
          details.code === 'validation_failed' &&
          message.includes('email')
        )
      ) {
        errorMessage = t.invalidEmail;
      } else if (
        details.code === 'signup_disabled' ||
        details.code === 'email_provider_disabled'
      ) {
        errorMessage = t.signupDisabled;
      } else if (
        message.includes('network') ||
        message.includes('failed to fetch') ||
        message.includes('timeout')
      ) {
        errorMessage = t.networkError;
      }

      console.error(
        'Ошибка регистрации:',
        details.code || details.status
      );

      alert(
        t.errorTitle,
        errorMessage,
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      submittingRef.current = false;

      setLoading(false);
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
        <TouchableOpacity
          onPress={() => {
            if (!submittingRef.current) {
              Keyboard.dismiss();

              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace(
                  '/screens/LoginScreen'
                );
              }
            }
          }}
          style={styles.backBtn}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel={t.back}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.textDark}
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          {t.title}
        </Text>

        <Text style={styles.subtitle}>
          {t.subtitle}
        </Text>

        <View style={styles.form}>
          <Input
            label={t.name}
            placeholder={t.namePlaceholder}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="name"
            editable={!loading}
            maxLength={100}
          />

          <Input
            label={t.email}
            placeholder="arman@mail.ru"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            editable={!loading}
            maxLength={254}
          />

          <Input
            label={t.password}
            placeholder={t.passwordPlaceholder}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            editable={!loading}
            maxLength={128}
          />

          <View style={styles.passwordOptions}>
            <Text style={styles.passwordHint}>
              {t.passwordHint}
            </Text>

            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => {
                setShowPassword(
                  (previous) => !previous
                );
              }}
              disabled={loading}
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
          </View>

          {password.length > 0 && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthHeader}>
                <Text style={styles.strengthLabel}>
                  {t.strength}
                </Text>

                <Text
                  style={[
                    styles.strengthValue,
                    {
                      color: strengthColor,
                    },
                  ]}
                >
                  {strengthLabels[passwordStrength]}
                </Text>
              </View>

              <View style={styles.strengthBars}>
                {[1, 2, 3, 4].map((level) => (
                  <View
                    key={level}
                    style={[
                      styles.strengthBar,
                      {
                        backgroundColor:
                          level <= passwordStrength
                            ? strengthColor
                            : colors.border,
                      },
                    ]}
                  />
                ))}
              </View>
            </View>
          )}
        </View>

        <Button
          title={t.register}
          onPress={handleRegister}
          loading={loading}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {t.hasAccount}{' '}
          </Text>

          <TouchableOpacity
            onPress={goToLogin}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel={t.login}
          >
            <Text style={styles.footerLink}>
              {t.login}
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

    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      marginBottom: spacing.lg,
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

    passwordHint: {
      fontSize: fontSize.xs,
      color: colors.textGray,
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

    strengthContainer: {
      padding: 14,
      borderRadius: 14,
      backgroundColor: colors.background,
      marginBottom: 10,
    },

    strengthHeader: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 10,
    },

    strengthLabel: {
      fontSize: fontSize.xs,
      color: colors.textGray,
      fontWeight: '500',
    },

    strengthValue: {
      fontSize: fontSize.xs,
      fontWeight: '700',
    },

    strengthBars: {
      flexDirection: 'row',
      gap: 6,
    },

    strengthBar: {
      flex: 1,
      height: 5,
      borderRadius: 5,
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
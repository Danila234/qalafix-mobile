import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import { useSettings, type ThemeColors } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ComponentRef,
} from 'react';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CODE_LENGTH = 8;
const RESEND_DELAY = 60;

const translations = {
  ru: {
    title: 'Восстановление пароля',
    subtitle:
      'Введите восьмизначный код восстановления, отправленный на вашу электронную почту',
    verify: 'Подтвердить код',
    verifying: 'Проверяем код...',
    noCode: 'Не получили письмо?',
    resend: 'Отправить код повторно',
    resendAfter: 'Отправить повторно через',
    sending: 'Отправляем...',
    back: 'Вернуться ко входу',
    error: 'Ошибка',
    invalidCode: 'Введите все 8 цифр кода.',
    expiredCode:
      'Код неверный или срок его действия истёк. Проверьте код или запросите новый.',
    networkError:
      'Проверьте подключение к интернету и попробуйте снова.',
    genericError:
      'Не удалось подтвердить код восстановления. Попробуйте снова.',
    resendError:
      'Не удалось отправить новый код.',
    rateLimit:
      'Слишком много запросов. Подождите немного и попробуйте снова.',
    sentTitle: 'Код отправлен',
    sentMessage:
      'Если аккаунт существует, новый код восстановления будет отправлен на указанную почту.',
    invalidEmail:
      'Не удалось определить электронную почту. Вернитесь на экран входа.',
    checkSpam:
      'Если письмо не пришло, проверьте папку «Спам». Никому не сообщайте код восстановления.',
    cleanupError:
      'Не удалось завершить предыдущую попытку восстановления. Необходимо завершить или отменить восстановление.',
    ok: 'Понятно',
    codeLabel: 'Код восстановления',
    loading: 'Загрузка...',
  },
  kk: {
    title: 'Құпиясөзді қалпына келтіру',
    subtitle:
      'Электрондық поштаңызға жіберілген сегіз таңбалы қалпына келтіру кодын енгізіңіз',
    verify: 'Кодты растау',
    verifying: 'Код тексерілуде...',
    noCode: 'Хат келмеді ме?',
    resend: 'Кодты қайта жіберу',
    resendAfter: 'Қайта жіберуге дейін',
    sending: 'Жіберілуде...',
    back: 'Кіру бетіне оралу',
    error: 'Қате',
    invalidCode: 'Кодтың барлық 8 цифрын енгізіңіз.',
    expiredCode:
      'Код қате немесе оның мерзімі аяқталған. Кодты тексеріңіз немесе жаңасын сұраңыз.',
    networkError:
      'Интернет байланысын тексеріп, қайталап көріңіз.',
    genericError:
      'Қалпына келтіру кодын растау мүмкін болмады. Қайталап көріңіз.',
    resendError:
      'Жаңа кодты жіберу мүмкін болмады.',
    rateLimit:
      'Сұраулар тым көп. Біраз күтіп, қайталап көріңіз.',
    sentTitle: 'Код жіберілді',
    sentMessage:
      'Егер тіркелгі бар болса, жаңа қалпына келтіру коды көрсетілген поштаға жіберіледі.',
    invalidEmail:
      'Электрондық поштаны анықтау мүмкін болмады. Кіру бетіне оралыңыз.',
    checkSpam:
      'Хат келмесе, «Спам» қалтасын тексеріңіз. Қалпына келтіру кодын ешкімге бермеңіз.',
    cleanupError:
      'Алдыңғы қалпына келтіру әрекетін аяқтау мүмкін болмады. Қалпына келтіруді аяқтаңыз немесе одан бас тартыңыз.',
    ok: 'Түсінікті',
    codeLabel: 'Қалпына келтіру коды',
    loading: 'Жүктелуде...',
  },
  en: {
    title: 'Reset your password',
    subtitle:
      'Enter the eight-digit recovery code sent to your email address',
    verify: 'Verify code',
    verifying: 'Verifying code...',
    noCode: "Didn't receive the email?",
    resend: 'Resend code',
    resendAfter: 'Resend in',
    sending: 'Sending...',
    back: 'Back to sign in',
    error: 'Error',
    invalidCode: 'Enter all 8 digits of the code.',
    expiredCode:
      'The code is incorrect or expired. Check the code or request a new one.',
    networkError:
      'Check your internet connection and try again.',
    genericError:
      'Unable to verify the recovery code. Please try again.',
    resendError:
      'Unable to send a new code.',
    rateLimit:
      'Too many requests. Please wait and try again.',
    sentTitle: 'Code sent',
    sentMessage:
      'If the account exists, a new recovery code will be sent to the specified email address.',
    invalidEmail:
      'Unable to determine your email address. Return to the sign-in screen.',
    checkSpam:
      'If the email has not arrived, check your spam folder. Never share your recovery code.',
    cleanupError:
      'Unable to finish the previous recovery attempt. Complete or cancel password recovery.',
    ok: 'OK',
    codeLabel: 'Recovery code',
    loading: 'Loading...',
  },
};

type RequestType = 'verify' | 'resend' | null;

const getErrorDetails = (error: unknown) => {
  if (typeof error === 'object' && error !== null) {
    const details = error as {
      code?: string;
      message?: string;
      status?: number;
    };

    return {
      code: details.code ?? '',
      message: details.message ?? '',
      status: details.status ?? 0,
    };
  }

  return {
    code: '',
    message: String(error),
    status: 0,
  };
};

export default function VerifyRecoveryScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    email?: string;
  }>();

  const {
    user,
    isLoading,
    isRecoveringPassword,
    isRecoveryReady,
    verifyRecoveryCode,
    resetPassword,
  } = useAuth();

  const { colors, language } = useSettings();

  const { alert } = useQalaAlert();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const email =
    typeof params.email === 'string'
      ? params.email.trim().toLowerCase()
      : '';

  const isValidEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const [code, setCode] = useState('');

  const [isFocused, setIsFocused] =
    useState(false);

  const [activeRequest, setActiveRequest] =
    useState<RequestType>(null);

  const [resendDeadline, setResendDeadline] =
    useState(
      () => Date.now() + RESEND_DELAY * 1000
    );

  const [secondsLeft, setSecondsLeft] =
    useState(RESEND_DELAY);

  const inputRef =
    useRef<ComponentRef<typeof TextInput>>(null);

  const requestRef = useRef(false);

  const mountedRef = useRef(true);

  const navigationRef = useRef(false);

  const loading = activeRequest !== null;

  usePreventRemove(loading, () => {});

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil(
          (resendDeadline - Date.now()) / 1000
        )
      );

      setSecondsLeft(remaining);
    };

    updateTimer();

    const interval = setInterval(
      updateTimer,
      1000
    );

    return () => clearInterval(interval);
  }, [resendDeadline]);

  useEffect(() => {
    if (
      isLoading ||
      loading ||
      navigationRef.current
    ) {
      return;
    }

    if (
      isRecoveringPassword &&
      isRecoveryReady
    ) {
      navigationRef.current = true;

      router.replace('/reset-password');

      return;
    }

    if (isRecoveringPassword) {
      navigationRef.current = true;

      router.replace('/reset-password');

      return;
    }

    if (user) {
      navigationRef.current = true;

      router.replace('/(tabs)');

      return;
    }
  }, [
    user,
    isLoading,
    loading,
    isRecoveringPassword,
    isRecoveryReady,
    router,
  ]);

  const startRequest = (
    type: Exclude<RequestType, null>
  ) => {
    if (requestRef.current) {
      return false;
    }

    requestRef.current = true;

    setActiveRequest(type);

    return true;
  };

  const finishRequest = () => {
    requestRef.current = false;

    if (mountedRef.current) {
      setActiveRequest(null);
    }
  };

  const showError = (message: string) => {
    if (!mountedRef.current) {
      return;
    }

    alert(
      t.error,
      message,
      [{ text: t.ok }],
      { type: 'error' }
    );
  };

  const handleCodeChange = (value: string) => {
    const digits = value
      .replace(/\D/g, '')
      .slice(0, CODE_LENGTH);

    setCode(digits);

    if (digits.length === CODE_LENGTH) {
      Keyboard.dismiss();
    }
  };

  const handleVerify = async () => {
    if (
      requestRef.current ||
      isLoading ||
      isRecoveringPassword ||
      user
    ) {
      return;
    }

    if (!isValidEmail) {
      showError(t.invalidEmail);
      return;
    }

    if (!/^\d{8}$/.test(code)) {
      showError(t.invalidCode);
      return;
    }

    if (!startRequest('verify')) {
      return;
    }

    Keyboard.dismiss();

    try {
      await verifyRecoveryCode(
        email,
        code
      );

      if (mountedRef.current) {
        setCode('');
      }
    } catch (error) {
      const details = getErrorDetails(error);

      const message =
        details.message.toLowerCase();

      if (
        details.message ===
          'RECOVERY_CLEANUP_REQUIRED'
      ) {
        showError(t.cleanupError);
      } else if (
        details.code === 'otp_expired' ||
        details.code === 'invalid_otp' ||
        details.message ===
          'INVALID_VERIFICATION_CODE' ||
        message.includes('expired') ||
        message.includes('invalid token')
      ) {
        if (mountedRef.current) {
          setCode('');
        }

        showError(t.expiredCode);
      } else if (
        details.status === 429 ||
        details.code ===
          'over_request_rate_limit' ||
        details.code ===
          'over_email_send_rate_limit'
      ) {
        showError(t.rateLimit);
      } else if (
        message.includes('network') ||
        message.includes('failed to fetch') ||
        message.includes('timeout')
      ) {
        showError(t.networkError);
      } else {
        showError(t.genericError);
      }
    } finally {
      finishRequest();
    }
  };

  const handleResend = async () => {
    if (
      requestRef.current ||
      isLoading ||
      isRecoveringPassword ||
      user ||
      Date.now() < resendDeadline
    ) {
      return;
    }

    if (!isValidEmail) {
      showError(t.invalidEmail);
      return;
    }

    if (!startRequest('resend')) {
      return;
    }

    Keyboard.dismiss();

    try {
      await resetPassword(email);

      if (!mountedRef.current) {
        return;
      }

      setCode('');

      setResendDeadline(
        Date.now() + RESEND_DELAY * 1000
      );

      setSecondsLeft(RESEND_DELAY);

      alert(
        t.sentTitle,
        t.sentMessage,
        [{ text: t.ok }],
        { type: 'success' }
      );
    } catch (error) {
      const details = getErrorDetails(error);

      const message =
        details.message.toLowerCase();

      if (
        details.status === 429 ||
        details.code ===
          'over_email_send_rate_limit' ||
        details.code ===
          'over_request_rate_limit'
      ) {
        if (mountedRef.current) {
          setResendDeadline(
            Date.now() + RESEND_DELAY * 1000
          );

          setSecondsLeft(RESEND_DELAY);
        }

        showError(t.rateLimit);
      } else if (
        message.includes('network') ||
        message.includes('failed to fetch') ||
        message.includes('timeout')
      ) {
        showError(t.networkError);
      } else {
        showError(t.resendError);
      }
    } finally {
      finishRequest();
    }
  };

  const handleBack = () => {
    if (
      requestRef.current ||
      isLoading ||
      isRecoveringPassword ||
      navigationRef.current
    ) {
      return;
    }

    Keyboard.dismiss();

    setCode('');

    navigationRef.current = true;

    router.replace('/screens/LoginScreen');
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);

    const remainder = seconds % 60;

    return `${String(minutes).padStart(
      2,
      '0'
    )}:${String(remainder).padStart(2, '0')}`;
  };

  const verifyDisabled =
    loading ||
    isLoading ||
    isRecoveringPassword ||
    !!user ||
    !isValidEmail ||
    code.length !== CODE_LENGTH;

  const resendDisabled =
    loading ||
    isLoading ||
    isRecoveringPassword ||
    !!user ||
    !isValidEmail ||
    secondsLeft > 0;

  const backDisabled =
    loading ||
    isLoading ||
    isRecoveringPassword;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            disabled={backDisabled}
            accessibilityRole="button"
            accessibilityLabel={t.back}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={colors.textDark}
            />
          </TouchableOpacity>

          <View style={styles.brand}>
            <Ionicons
              name="location"
              size={23}
              color={colors.primary}
            />

            <Text style={styles.brandText}>
              QalaFix
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={
            styles.scrollContent
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons
                name="key-outline"
                size={48}
                color={colors.primary}
              />

              <View style={styles.checkBadge}>
                <Ionicons
                  name="lock-closed"
                  size={14}
                  color={colors.onPrimary}
                />
              </View>
            </View>

            <Text style={styles.title}>
              {t.title}
            </Text>

            <Text style={styles.subtitle}>
              {t.subtitle}
            </Text>

            {isValidEmail && (
              <View style={styles.emailBadge}>
                <Ionicons
                  name="mail-outline"
                  size={17}
                  color={colors.primary}
                />

                <Text
                  style={styles.emailText}
                  selectable
                >
                  {email}
                </Text>
              </View>
            )}
          </View>

          {isValidEmail ? (
            <>
              <View style={styles.form}>
                <Text style={styles.label}>
                  {t.codeLabel}
                </Text>

                <View style={styles.codeContainer}>
                  <Pressable
                    style={styles.codeRow}
                    onPress={() => {
                      if (
                        !loading &&
                        !isLoading &&
                        !isRecoveringPassword &&
                        !user
                      ) {
                        inputRef.current?.focus();
                      }
                    }}
                    accessible={false}
                  >
                    {Array.from({
                      length: CODE_LENGTH,
                    }).map((_, index) => {
                      const digit =
                        code[index] ?? '';

                      const isActive =
                        isFocused &&
                        index === code.length;

                      return (
                        <View
                          key={index}
                          style={[
                            styles.codeBox,
                            digit
                              ? styles.codeBoxFilled
                              : undefined,
                            isActive
                              ? styles.codeBoxActive
                              : undefined,
                          ]}
                        >
                          <Text
                            style={[
                              styles.codeDigit,
                              !digit &&
                                styles.codePlaceholder,
                            ]}
                          >
                            {digit || '–'}
                          </Text>
                        </View>
                      );
                    })}
                  </Pressable>

                  <TextInput
                    ref={inputRef}
                    value={code}
                    onChangeText={handleCodeChange}
                    onFocus={() =>
                      setIsFocused(true)
                    }
                    onBlur={() =>
                      setIsFocused(false)
                    }
                    style={styles.hiddenInput}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    autoComplete="one-time-code"
                    editable={
                      !loading &&
                      !isLoading &&
                      !isRecoveringPassword &&
                      !user
                    }
                    caretHidden
                    autoCorrect={false}
                    accessibilityLabel={
                      t.codeLabel
                    }
                    selection={{
                      start: code.length,
                      end: code.length,
                    }}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.verifyButton,
                    verifyDisabled &&
                      styles.buttonDisabled,
                  ]}
                  onPress={handleVerify}
                  disabled={verifyDisabled}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                >
                  {activeRequest === 'verify' ||
                  isLoading ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.onPrimary}
                    />
                  ) : (
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={21}
                      color={colors.onPrimary}
                    />
                  )}

                  <Text
                    style={styles.verifyButtonText}
                  >
                    {activeRequest === 'verify'
                      ? t.verifying
                      : isLoading
                        ? t.loading
                        : t.verify}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.resendSection}>
                <Text style={styles.noCodeText}>
                  {t.noCode}
                </Text>

                <TouchableOpacity
                  style={styles.resendButton}
                  onPress={handleResend}
                  disabled={resendDisabled}
                  accessibilityRole="button"
                >
                  {activeRequest === 'resend' ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.primary}
                    />
                  ) : (
                    <Ionicons
                      name="refresh-outline"
                      size={18}
                      color={
                        resendDisabled
                          ? colors.textLight
                          : colors.primary
                      }
                    />
                  )}

                  <Text
                    style={[
                      styles.resendText,
                      resendDisabled &&
                        styles.resendTextDisabled,
                    ]}
                  >
                    {activeRequest === 'resend'
                      ? t.sending
                      : secondsLeft > 0
                        ? `${t.resendAfter} ${formatTime(
                            secondsLeft
                          )}`
                        : t.resend}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.infoBox}>
                <Ionicons
                  name="information-circle-outline"
                  size={21}
                  color={colors.primary}
                />

                <Text style={styles.infoText}>
                  {t.checkSpam}
                </Text>
              </View>
            </>
          ) : (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={26}
                color={colors.error}
              />

              <Text style={styles.errorText}>
                {t.invalidEmail}
              </Text>
            </View>
          )}

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.footerButton}
              onPress={handleBack}
              disabled={backDisabled}
              accessibilityRole="button"
            >
              <Ionicons
                name="arrow-back-outline"
                size={18}
                color={colors.textGray}
              />

              <Text style={styles.footerText}>
                {t.back}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    keyboardContainer: {
      flex: 1,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 12,
    },

    backButton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },

    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },

    brandText: {
      fontSize: 23,
      fontWeight: '800',
      color: colors.primary,
    },

    headerSpacer: {
      width: 44,
    },

    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingTop: 28,
      paddingBottom: 24,
    },

    hero: {
      alignItems: 'center',
      marginBottom: 32,
    },

    heroIcon: {
      width: 104,
      height: 104,
      borderRadius: 34,
      backgroundColor: `${colors.primary}18`,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },

    checkBadge: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.background,
    },

    title: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.textDark,
      textAlign: 'center',
      marginBottom: 12,
    },

    subtitle: {
      fontSize: 15,
      lineHeight: 23,
      color: colors.textGray,
      textAlign: 'center',
      maxWidth: 340,
    },

    emailBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: `${colors.primary}12`,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginTop: 18,
      gap: 8,
      maxWidth: '100%',
    },

    emailText: {
      flexShrink: 1,
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },

    form: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textDark,
      marginBottom: 12,
    },

    codeContainer: {
      position: 'relative',
      width: '100%',
    },

    codeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 5,
    },

    codeBox: {
      flex: 1,
      minWidth: 0,
      height: 54,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },

    codeBoxFilled: {
      borderColor: colors.primary,
      backgroundColor: `${colors.primary}0D`,
    },

    codeBoxActive: {
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: `${colors.primary}12`,
    },

    codeDigit: {
      fontSize: 23,
      fontWeight: '700',
      color: colors.textDark,
      fontVariant: ['tabular-nums'],
    },

    codePlaceholder: {
      color: colors.textLight,
      fontWeight: '400',
    },

    hiddenInput: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: 54,
      opacity: 0.01,
      color: 'transparent',
      backgroundColor: 'transparent',
      fontSize: 16,
    },

    verifyButton: {
      minHeight: 56,
      borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      paddingHorizontal: 16,
      marginTop: 24,
      gap: 10,
    },

    buttonDisabled: {
      opacity: 0.5,
    },

    verifyButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.onPrimary,
    },

    resendSection: {
      alignItems: 'center',
      marginTop: 28,
    },

    noCodeText: {
      fontSize: 14,
      color: colors.textGray,
      marginBottom: 8,
    },

    resendButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      minHeight: 44,
      paddingHorizontal: 8,
    },

    resendText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
      textAlign: 'center',
      flexShrink: 1,
    },

    resendTextDisabled: {
      color: colors.textLight,
    },

    infoBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: `${colors.primary}0D`,
      borderRadius: 14,
      padding: 14,
      marginTop: 24,
      borderWidth: 1,
      borderColor: `${colors.primary}20`,
    },

    infoText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: colors.textGray,
    },

    errorBox: {
      alignItems: 'center',
      backgroundColor: `${colors.error}12`,
      borderRadius: 16,
      padding: 20,
      gap: 12,
    },

    errorText: {
      fontSize: 14,
      lineHeight: 21,
      textAlign: 'center',
      color: colors.error,
    },

    footer: {
      marginTop: 'auto',
      paddingTop: 32,
      alignItems: 'center',
    },

    footerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
      gap: 8,
    },

    footerText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.textGray,
    },
  });
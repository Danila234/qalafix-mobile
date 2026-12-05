import Button from '@/components/Button';
import Input from '@/components/Input';
import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import { useSettings, type ThemeColors } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import {
    usePreventRemove,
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
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const translations = {
  ru: {
    title: 'Новый пароль',
    subtitle:
      'Придумайте новый надёжный пароль для вашего аккаунта QalaFix.',
    password: 'Новый пароль',
    confirmPassword: 'Повторите пароль',
    placeholder: 'Минимум 8 символов',
    confirmPlaceholder: 'Введите пароль ещё раз',
    save: 'Сохранить пароль',
    loading: 'Проверяем сессию восстановления...',
    invalidTitle: 'Восстановление недоступно',
    invalidMessage:
      'Сессия восстановления недействительна или срок её действия истёк. Запросите новый код восстановления.',
    login: 'Вернуться ко входу',
    errorTitle: 'Ошибка',
    emptyFields: 'Заполните оба поля.',
    shortPassword:
      'Пароль должен содержать минимум 8 символов.',
    mismatch: 'Пароли не совпадают.',
    saveError:
      'Не удалось изменить пароль. Попробуйте снова.',
    successTitle: 'Пароль изменён!',
    successMessage:
      'Ваш новый пароль успешно сохранён. Теперь вы можете войти в аккаунт.',
    successButton: 'Войти в аккаунт',
    security:
      'Используйте уникальный пароль и никому его не сообщайте.',
    cancel: 'Отменить восстановление',
    cancelTitle: 'Отменить восстановление?',
    cancelMessage:
      'Вы сможете запросить новый код восстановления пароля.',
    cancelConfirm: 'Отменить',
    stay: 'Продолжить восстановление',
    cancelError:
      'Не удалось завершить восстановление. Проверьте интернет-соединение и попробуйте снова.',
    finishTitle: 'Завершите восстановление',
    finishMessage:
      'Необходимо завершить текущую сессию восстановления перед повторным входом.',
    finishButton: 'Завершить восстановление',
    changedMessage:
      'Пароль уже изменён. Осталось завершить активные сессии.',
    samePassword:
      'Новый пароль должен отличаться от предыдущего.',
    weakPassword:
      'Выберите более надёжный пароль.',
    networkError:
      'Проверьте интернет-соединение и попробуйте снова.',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',
  },

  kk: {
    title: 'Жаңа құпия сөз',
    subtitle:
      'QalaFix аккаунтыңыз үшін жаңа сенімді құпия сөз ойлап табыңыз.',
    password: 'Жаңа құпия сөз',
    confirmPassword: 'Құпия сөзді қайталаңыз',
    placeholder: 'Кемінде 8 таңба',
    confirmPlaceholder: 'Құпия сөзді қайта енгізіңіз',
    save: 'Құпия сөзді сақтау',
    loading:
      'Қалпына келтіру сеансы тексерілуде...',
    invalidTitle:
      'Қалпына келтіру қолжетімсіз',
    invalidMessage:
      'Қалпына келтіру сеансы жарамсыз немесе мерзімі аяқталған. Жаңа қалпына келтіру кодын сұраңыз.',
    login: 'Кіру бетіне оралу',
    errorTitle: 'Қате',
    emptyFields: 'Екі өрісті де толтырыңыз.',
    shortPassword:
      'Құпия сөз кемінде 8 таңбадан тұруы керек.',
    mismatch: 'Құпия сөздер сәйкес келмейді.',
    saveError:
      'Құпия сөзді өзгерту мүмкін болмады. Қайталап көріңіз.',
    successTitle: 'Құпия сөз өзгертілді!',
    successMessage:
      'Жаңа құпия сөзіңіз сәтті сақталды. Енді аккаунтыңызға кіре аласыз.',
    successButton: 'Аккаунтқа кіру',
    security:
      'Бірегей құпия сөз қолданыңыз және оны ешкімге айтпаңыз.',
    cancel: 'Қалпына келтіруден бас тарту',
    cancelTitle:
      'Қалпына келтіруден бас тартасыз ба?',
    cancelMessage:
      'Құпия сөзді қалпына келтіру үшін жаңа код сұрай аласыз.',
    cancelConfirm: 'Бас тарту',
    stay: 'Қалпына келтіруді жалғастыру',
    cancelError:
      'Қалпына келтіруді аяқтау мүмкін болмады. Интернет байланысын тексеріп, қайталап көріңіз.',
    finishTitle: 'Қалпына келтіруді аяқтаңыз',
    finishMessage:
      'Қайта кіру алдында ағымдағы қалпына келтіру сеансын аяқтау қажет.',
    finishButton: 'Қалпына келтіруді аяқтау',
    changedMessage:
      'Құпия сөз өзгертілді. Белсенді сеанстарды аяқтау қажет.',
    samePassword:
      'Жаңа құпия сөз алдыңғысынан өзгеше болуы керек.',
    weakPassword:
      'Сенімдірек құпия сөз таңдаңыз.',
    networkError:
      'Интернет байланысын тексеріп, қайталап көріңіз.',
    showPassword: 'Құпия сөзді көрсету',
    hidePassword: 'Құпия сөзді жасыру',
  },

  en: {
    title: 'New password',
    subtitle:
      'Create a new strong password for your QalaFix account.',
    password: 'New password',
    confirmPassword: 'Confirm password',
    placeholder: 'At least 8 characters',
    confirmPlaceholder: 'Enter your password again',
    save: 'Save password',
    loading: 'Checking your recovery session...',
    invalidTitle: 'Recovery unavailable',
    invalidMessage:
      'The recovery session is invalid or has expired. Request a new recovery code.',
    login: 'Back to sign in',
    errorTitle: 'Error',
    emptyFields: 'Please complete both fields.',
    shortPassword:
      'Your password must contain at least 8 characters.',
    mismatch: 'Passwords do not match.',
    saveError:
      'Unable to change your password. Please try again.',
    successTitle: 'Password changed!',
    successMessage:
      'Your new password has been saved successfully. You can now sign in.',
    successButton: 'Sign in',
    security:
      'Use a unique password and never share it with anyone.',
    cancel: 'Cancel recovery',
    cancelTitle: 'Cancel password recovery?',
    cancelMessage:
      'You can request a new password recovery code later.',
    cancelConfirm: 'Cancel recovery',
    stay: 'Continue recovery',
    cancelError:
      'Unable to finish recovery. Check your internet connection and try again.',
    finishTitle: 'Finish password recovery',
    finishMessage:
      'You must finish the current recovery session before signing in again.',
    finishButton: 'Finish recovery',
    changedMessage:
      'Your password has been changed. Active sessions still need to be signed out.',
    samePassword:
      'Your new password must differ from your previous password.',
    weakPassword:
      'Choose a stronger password.',
    networkError:
      'Check your internet connection and try again.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
};

type ScreenStatus =
  | 'loading'
  | 'ready'
  | 'error'
  | 'finish'
  | 'success';

type ActiveRequest =
  | 'save'
  | 'cancel'
  | 'finish'
  | null;

function getErrorDetails(error: unknown) {
  if (
    typeof error === 'object' &&
    error !== null
  ) {
    const details = error as {
      code?: string;
      message?: string;
    };

    return {
      code:
        details.code?.toLowerCase() ?? '',
      message:
        details.message ?? '',
    };
  }

  return {
    code: '',
    message: String(error),
  };
}

function isNetworkError(error: unknown) {
  const { message } =
    getErrorDetails(error);

  const normalized =
    message.toLowerCase();

  return (
    normalized.includes('network') ||
    normalized.includes('failed to fetch') ||
    normalized.includes('timeout')
  );
}

export default function ResetPasswordScreen() {
  const router = useRouter();

  const insets = useSafeAreaInsets();

  const {
    user,
    isLoading,
    isRecoveringPassword,
    isRecoveryReady,
    completePasswordRecovery,
    cancelPasswordRecovery,
  } = useAuth();

  const { colors, language } =
    useSettings();

  const { alert } = useQalaAlert();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [status, setStatus] =
    useState<ScreenStatus>('loading');

  const [password, setPassword] =
    useState('');

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState('');

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [
    activeRequest,
    setActiveRequest,
  ] = useState<ActiveRequest>(null);

  const [
    passwordChanged,
    setPasswordChanged,
  ] = useState(false);

  const [canLeave, setCanLeave] =
    useState(false);

  const [
    destination,
    setDestination,
  ] = useState<
    'login' | 'tabs' | null
  >(null);

  const requestRef =
    useRef<ActiveRequest>(null);

  const mountedRef = useRef(true);

  const navigationRef = useRef(false);

  const busy = activeRequest !== null;

  const saving =
    activeRequest === 'save';

  const startRequest = (
    request: Exclude<
      ActiveRequest,
      null
    >
  ) => {
    if (requestRef.current) {
      return false;
    }

    requestRef.current = request;

    setActiveRequest(request);

    return true;
  };

  const finishRequest = () => {
    requestRef.current = null;

    if (mountedRef.current) {
      setActiveRequest(null);
    }
  };

  const clearPasswords = () => {
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (
      !canLeave ||
      !destination ||
      isLoading ||
      isRecoveringPassword ||
      busy ||
      navigationRef.current
    ) {
      return;
    }

    navigationRef.current = true;

    router.replace(
      destination === 'tabs'
        ? '/(tabs)'
        : '/screens/LoginScreen'
    );
  }, [
    canLeave,
    destination,
    isLoading,
    isRecoveringPassword,
    busy,
    router,
  ]);

  useEffect(() => {
    if (
      isLoading ||
      busy ||
      requestRef.current ||
      canLeave ||
      status === 'success' ||
      status === 'finish'
    ) {
      return;
    }

    if (
      isRecoveringPassword &&
      isRecoveryReady
    ) {
      setStatus('ready');

      return;
    }

    clearPasswords();

    if (isRecoveringPassword) {
      setStatus('finish');

      return;
    }

    setStatus('error');
  }, [
    isLoading,
    isRecoveringPassword,
    isRecoveryReady,
    busy,
    canLeave,
    status,
  ]);

  const navigateAfterRecovery = (
    target: 'login' | 'tabs' = 'login'
  ) => {
    clearPasswords();

    setDestination(target);

    setCanLeave(true);
  };

  const handleSavePassword = async () => {
    if (
      requestRef.current ||
      isLoading ||
      status !== 'ready' ||
      !isRecoveringPassword ||
      !isRecoveryReady
    ) {
      return;
    }

    if (!password || !confirmPassword) {
      alert(
        t.errorTitle,
        t.emptyFields,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    if (password.length < 8) {
      alert(
        t.errorTitle,
        t.shortPassword,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    if (password !== confirmPassword) {
      alert(
        t.errorTitle,
        t.mismatch,
        undefined,
        { type: 'warning' }
      );

      return;
    }

    if (!startRequest('save')) {
      return;
    }

    Keyboard.dismiss();

    try {
      await completePasswordRecovery(
        password
      );

      if (!mountedRef.current) {
        return;
      }

      clearPasswords();

      setPasswordChanged(true);

      setStatus('success');
    } catch (error) {
      if (!mountedRef.current) {
        return;
      }

      const { code, message } =
        getErrorDetails(error);

      if (
        message ===
        'PASSWORD_CHANGED_SIGNOUT_REQUIRED'
      ) {
        clearPasswords();

        setPasswordChanged(true);

        setStatus('finish');

        return;
      }

      if (
        message ===
          'INVALID_RECOVERY_SESSION' ||
        message ===
          'RECOVERY_NOT_ACTIVE'
      ) {
        clearPasswords();

        setStatus('finish');

        return;
      }

      const errorMessage =
        code === 'same_password'
          ? t.samePassword
          : code === 'weak_password'
            ? t.weakPassword
            : isNetworkError(error)
              ? t.networkError
              : t.saveError;

      alert(
        t.errorTitle,
        errorMessage,
        undefined,
        { type: 'error' }
      );
    } finally {
      finishRequest();
    }
  };

  const handleCancelRecovery =
    async () => {
      if (
        isLoading ||
        !startRequest('cancel')
      ) {
        return;
      }

      Keyboard.dismiss();

      try {
        if (isRecoveringPassword) {
          await cancelPasswordRecovery();
        }

        if (!mountedRef.current) {
          return;
        }

        navigateAfterRecovery(
          !isRecoveringPassword && user
            ? 'tabs'
            : 'login'
        );
      } catch {
        if (!mountedRef.current) {
          return;
        }

        alert(
          t.errorTitle,
          t.cancelError,
          undefined,
          { type: 'error' }
        );
      } finally {
        finishRequest();
      }
    };

  const confirmCancellation = () => {
    if (
      requestRef.current ||
      isLoading
    ) {
      return;
    }

    Keyboard.dismiss();

    alert(
      t.cancelTitle,
      t.cancelMessage,
      [
        {
          text: t.stay,
          style: 'cancel',
        },
        {
          text: t.cancelConfirm,
          style: 'destructive',
          onPress: handleCancelRecovery,
        },
      ],
      {
        type: 'confirm',
        cancelable: true,
      }
    );
  };

  const handleFinishRecovery =
    async () => {
      if (
        isLoading ||
        !startRequest('finish')
      ) {
        return;
      }

      Keyboard.dismiss();

      try {
        if (isRecoveringPassword) {
          await cancelPasswordRecovery();
        }

        if (!mountedRef.current) {
          return;
        }

        clearPasswords();

        if (passwordChanged) {
          setStatus('success');
        } else {
          navigateAfterRecovery(
            !isRecoveringPassword && user
              ? 'tabs'
              : 'login'
          );
        }
      } catch {
        if (!mountedRef.current) {
          return;
        }

        alert(
          t.errorTitle,
          t.cancelError,
          undefined,
          { type: 'error' }
        );
      } finally {
        finishRequest();
      }
    };

  const goToLogin = () => {
    if (
      requestRef.current ||
      isLoading
    ) {
      return;
    }

    if (isRecoveringPassword) {
      confirmCancellation();

      return;
    }

    navigateAfterRecovery(
      user ? 'tabs' : 'login'
    );
  };

  usePreventRemove(
    !canLeave &&
      (
        busy ||
        isLoading ||
        isRecoveringPassword ||
        status === 'success'
      ),
    () => {
      if (
        requestRef.current ||
        isLoading
      ) {
        return;
      }

      if (
        status === 'success' &&
        !isRecoveringPassword
      ) {
        navigateAfterRecovery('login');

        return;
      }

      if (
        passwordChanged ||
        status === 'finish'
      ) {
        handleFinishRecovery();

        return;
      }

      confirmCancellation();
    }
  );

  const visibleStatus: ScreenStatus =
    isLoading
      ? 'loading'
      : status === 'ready' &&
          !busy &&
          (
            !isRecoveringPassword ||
            !isRecoveryReady
          )
        ? isRecoveringPassword
          ? 'finish'
          : 'error'
        : status;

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
            paddingTop: insets.top + 32,
            paddingBottom:
              insets.bottom + 24,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Ionicons
              name="location"
              size={23}
              color={colors.onPrimary}
            />
          </View>

          <Text style={styles.brandText}>
            QalaFix
          </Text>
        </View>

        {visibleStatus === 'loading' && (
          <View style={styles.statusCard}>
            <ActivityIndicator
              size="large"
              color={colors.primary}
            />

            <Text style={styles.statusTitle}>
              {t.loading}
            </Text>
          </View>
        )}

        {visibleStatus === 'error' && (
          <View style={styles.statusCard}>
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor:
                    colors.error + '20',
                },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={56}
                color={colors.error}
              />
            </View>

            <Text style={styles.statusTitle}>
              {t.invalidTitle}
            </Text>

            <Text
              style={styles.statusDescription}
            >
              {t.invalidMessage}
            </Text>

            <View style={styles.fullButton}>
              <Button
                title={t.login}
                onPress={goToLogin}
                disabled={busy}
                loading={
                  activeRequest === 'cancel'
                }
              />
            </View>
          </View>
        )}

        {visibleStatus === 'ready' && (
          <>
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor:
                    colors.primary + '20',
                },
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={48}
                color={colors.primary}
              />
            </View>

            <Text style={styles.title}>
              {t.title}
            </Text>

            <Text style={styles.subtitle}>
              {t.subtitle}
            </Text>

            <View style={styles.form}>
              <Input
                label={t.password}
                placeholder={t.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={
                  !busy &&
                  isRecoveryReady
                }
                maxLength={128}
              />

              <Pressable
                style={styles.visibilityButton}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? t.hidePassword
                    : t.showPassword
                }
                onPress={() =>
                  setShowPassword(
                    (previous) => !previous
                  )
                }
              >
                <Ionicons
                  name={
                    showPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={19}
                  color={colors.textGray}
                />

                <Text
                  style={styles.visibilityText}
                >
                  {showPassword
                    ? t.hidePassword
                    : t.showPassword}
                </Text>
              </Pressable>

              <Input
                label={t.confirmPassword}
                placeholder={
                  t.confirmPlaceholder
                }
                value={confirmPassword}
                onChangeText={
                  setConfirmPassword
                }
                secureTextEntry={
                  !showConfirmPassword
                }
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={
                  !busy &&
                  isRecoveryReady
                }
                maxLength={128}
                onSubmitEditing={
                  handleSavePassword
                }
                returnKeyType="done"
              />

              <Pressable
                style={styles.visibilityButton}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={
                  showConfirmPassword
                    ? t.hidePassword
                    : t.showPassword
                }
                onPress={() =>
                  setShowConfirmPassword(
                    (previous) => !previous
                  )
                }
              >
                <Ionicons
                  name={
                    showConfirmPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={19}
                  color={colors.textGray}
                />

                <Text
                  style={styles.visibilityText}
                >
                  {showConfirmPassword
                    ? t.hidePassword
                    : t.showPassword}
                </Text>
              </Pressable>
            </View>

            <Button
              title={t.save}
              onPress={handleSavePassword}
              loading={saving}
              disabled={
                busy ||
                !isRecoveringPassword ||
                !isRecoveryReady
              }
            />

            <View style={styles.securityCard}>
              <Ionicons
                name="shield-checkmark-outline"
                size={24}
                color={colors.primary}
              />

              <Text style={styles.securityText}>
                {t.security}
              </Text>
            </View>

            <Pressable
              style={[
                styles.cancelButton,
                busy && styles.disabled,
              ]}
              disabled={busy}
              accessibilityRole="button"
              onPress={confirmCancellation}
            >
              {activeRequest === 'cancel' ? (
                <ActivityIndicator
                  size="small"
                  color={colors.textGray}
                />
              ) : (
                <Text style={styles.cancelText}>
                  {t.cancel}
                </Text>
              )}
            </Pressable>
          </>
        )}

        {visibleStatus === 'finish' && (
          <View style={styles.statusCard}>
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor:
                    colors.warning + '20',
                },
              ]}
            >
              <Ionicons
                name="shield-outline"
                size={56}
                color={colors.warning}
              />
            </View>

            <Text style={styles.statusTitle}>
              {t.finishTitle}
            </Text>

            <Text
              style={styles.statusDescription}
            >
              {passwordChanged
                ? t.changedMessage
                : t.finishMessage}
            </Text>

            <View style={styles.fullButton}>
              <Button
                title={t.finishButton}
                onPress={handleFinishRecovery}
                loading={
                  activeRequest === 'finish'
                }
                disabled={busy}
              />
            </View>
          </View>
        )}

        {visibleStatus === 'success' && (
          <View style={styles.statusCard}>
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor:
                    colors.success + '20',
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={64}
                color={colors.success}
              />
            </View>

            <Text style={styles.statusTitle}>
              {t.successTitle}
            </Text>

            <Text
              style={styles.statusDescription}
            >
              {t.successMessage}
            </Text>

            <View style={styles.fullButton}>
              <Button
                title={t.successButton}
                onPress={() =>
                  navigateAfterRecovery('login')
                }
                disabled={
                  busy ||
                  isRecoveringPassword ||
                  isLoading
                }
              />
            </View>
          </View>
        )}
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
      flexGrow: 1,
      paddingHorizontal: 24,
    },

    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 40,
    },

    brandIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    brandText: {
      fontSize: 21,
      fontWeight: '800',
      color: colors.primary,
    },

    heroIcon: {
      width: 100,
      height: 100,
      borderRadius: 30,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },

    title: {
      fontSize: 30,
      fontWeight: '800',
      color: colors.textDark,
      marginBottom: 12,
    },

    subtitle: {
      fontSize: 15,
      lineHeight: 23,
      color: colors.textGray,
      marginBottom: 32,
    },

    form: {
      marginBottom: 16,
    },

    visibilityButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 6,
      paddingVertical: 8,
      marginBottom: 12,
    },

    visibilityText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textGray,
    },

    securityCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 16,
      borderRadius: 16,
      backgroundColor:
        colors.primary + '12',
      marginTop: 24,
    },

    securityText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: colors.textGray,
    },

    cancelButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      marginTop: 16,
    },

    cancelText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textGray,
      textAlign: 'center',
    },

    disabled: {
      opacity: 0.5,
    },

    statusCard: {
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 28,
      padding: 28,
      borderWidth: 1,
      borderColor: colors.border,
    },

    statusTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.textDark,
      textAlign: 'center',
      marginTop: 12,
      marginBottom: 12,
    },

    statusDescription: {
      fontSize: 15,
      lineHeight: 23,
      color: colors.textGray,
      textAlign: 'center',
    },

    fullButton: {
      width: '100%',
      marginTop: 28,
    },
  });
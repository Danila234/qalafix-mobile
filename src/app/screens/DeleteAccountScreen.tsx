import Card from '@/components/Card';
import { useQalaAlert } from '@/context/AlertContext';
import { useAuth } from '@/context/AuthContext';
import { useSettings, type ThemeColors } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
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
    title: 'Удаление аккаунта',
    heading: 'Удалить аккаунт?',
    description: 'Это действие необратимо. Восстановить удалённый аккаунт будет невозможно.',
    dataTitle: 'Будут удалены',
    items: [
      'Профиль, аватарка и данные авторизации',
      'Ваши реакции',
      'Ваши голоса поддержки',
      'Уведомления',
      'Обращения в техническую поддержку',
    ],
    password: 'Текущий пароль',
    placeholder: 'Введите пароль',
    confirmation: 'Я понимаю последствия удаления аккаунта',
    delete: 'Удалить аккаунт навсегда',
    deleting: 'Удаление аккаунта...',
    cancel: 'Отмена',
    warning: 'Ваши обращения, фотографии, статусы, комментарии и ответы сохранятся без привязки к аккаунту. Вместо имени будет указано, что аккаунт удалён. Также сохранится обезличенная запись о факте удаления. Личные сведения в тексте и фотографиях автоматически не удаляются.',
    confirmTitle: 'Подтвердите удаление',
    confirmMessage: 'Вы действительно хотите навсегда удалить свой аккаунт?',
    error: 'Ошибка',
    passwordError: 'Неверный пароль или не удалось подтвердить пароль.',
    deleteError: 'Не удалось подтвердить завершение удаления. Часть данных могла быть удалена. Проверьте состояние аккаунта перед повторной попыткой.',
    back: 'Назад',
  },
  kk: {
    title: 'Аккаунтты жою',
    heading: 'Аккаунтты жою керек пе?',
    description: 'Бұл әрекетті қайтару мүмкін емес. Жойылған аккаунт қалпына келтірілмейді.',
    dataTitle: 'Жойылатын деректер',
    items: [
      'Профиль, аватар және кіру деректері',
      'Сіздің реакцияларыңыз',
      'Сіздің қолдау дауыстарыңыз',
      'Хабарландырулар',
      'Техникалық қолдау өтініштері',
    ],
    password: 'Ағымдағы құпиясөз',
    placeholder: 'Құпиясөзді енгізіңіз',
    confirmation: 'Аккаунтты жою салдарын түсінемін',
    delete: 'Аккаунтты біржола жою',
    deleting: 'Аккаунт жойылуда...',
    cancel: 'Бас тарту',
    warning: 'Өтініштеріңіз, фотосуреттер, мәртебелер, пікірлер мен жауаптар аккаунтпен байланыссыз сақталады. Атыңыздың орнына аккаунттың жойылғаны көрсетіледі. Жою туралы иесіздендірілген жазба сақталады. Мәтін мен фотосуреттердегі жеке деректер автоматты түрде жойылмайды.',
    confirmTitle: 'Жоюды растаңыз',
    confirmMessage: 'Аккаунтыңызды біржола жойғыңыз келе ме?',
    error: 'Қате',
    passwordError: 'Құпиясөз қате немесе оны растау мүмкін болмады.',
    deleteError: 'Жоюдың аяқталғанын растау мүмкін болмады. Кейбір деректер жойылған болуы мүмкін. Қайта әрекеттен бұрын аккаунт күйін тексеріңіз.',
    back: 'Артқа',
  },
  en: {
    title: 'Delete account',
    heading: 'Delete your account?',
    description: 'This action is irreversible. A deleted account cannot be restored.',
    dataTitle: 'Data to be deleted',
    items: [
      'Profile, avatar and sign-in data',
      'Your reactions',
      'Your support votes',
      'Notifications',
      'Technical support tickets',
    ],
    password: 'Current password',
    placeholder: 'Enter your password',
    confirmation: 'I understand the consequences of deleting my account',
    delete: 'Permanently delete account',
    deleting: 'Deleting account...',
    cancel: 'Cancel',
    warning: 'Your reports, photographs, statuses, comments and replies will remain without a link to your account. Your name will be replaced with a deleted-account label. A de-identified deletion record will remain. Personal information in text and photographs is not automatically removed.',
    confirmTitle: 'Confirm deletion',
    confirmMessage: 'Are you sure you want to permanently delete your account?',
    error: 'Error',
    passwordError: 'Incorrect password or password verification failed.',
    deleteError: 'Account deletion could not be confirmed. Some data may have been deleted. Check your account status before retrying.',
    back: 'Back',
  },
};

const itemIcons = [
  'person-outline',
  'heart-outline',
  'thumbs-up-outline',
  'notifications-outline',
  'headset-outline',
] as const;

export default function DeleteAccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { deleteAccount } = useAuth();
  const { alert } = useQalaAlert();
  const { colors, language } = useSettings();

  const t = translations[language];

  const styles = useMemo(
    () => createStyles(colors),
    [colors]
  );

  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const deletingRef = useRef(false);

  const canDelete =
    password.length > 0 &&
    confirmed &&
    !deleting;

  const handleBack = () => {
    if (deletingRef.current) {
      return;
    }

    Keyboard.dismiss();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/screens/SettingsScreen');
    }
  };

  const performDeletion = async () => {
    if (deletingRef.current || !canDelete) {
      return;
    }

    deletingRef.current = true;
    setDeleting(true);
    Keyboard.dismiss();

    try {
      await deleteAccount(password);
      setPassword('');
      setConfirmed(false);
    } catch (error) {
      const code =
        error instanceof Error
          ? error.message
          : '';

      setPassword('');
      setConfirmed(false);

      alert(
        t.error,
        code === 'PASSWORD_VERIFICATION_FAILED'
          ? t.passwordError
          : t.deleteError,
        undefined,
        {
          type: 'error',
        }
      );
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  const handleDelete = () => {
    if (!canDelete || deletingRef.current) {
      return;
    }

    Keyboard.dismiss();

    alert(
      t.confirmTitle,
      t.confirmMessage,
      [
        {
          text: t.cancel,
          style: 'cancel',
        },
        {
          text: t.delete,
          style: 'destructive',
          onPress: performDeletion,
        },
      ],
      {
        type: 'delete',
        cancelable: true,
      }
    );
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
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          disabled={deleting}
          accessibilityLabel={t.back}
          accessibilityRole="button"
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

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom: insets.bottom + 24,
          },
        ]}
      >
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="trash-outline"
              size={42}
              color={colors.error}
            />
          </View>

          <Text style={styles.heroTitle}>
            {t.heading}
          </Text>

          <Text style={styles.description}>
            {t.description}
          </Text>
        </View>

        <Card style={styles.dataCard}>
          <Text style={styles.sectionTitle}>
            {t.dataTitle}
          </Text>

          {t.items.map((item, index) => (
            <View
              key={index}
              style={[
                styles.dataRow,
                index === t.items.length - 1 &&
                  styles.lastRow,
              ]}
            >
              <View style={styles.dataIcon}>
                <Ionicons
                  name={itemIcons[index]}
                  size={21}
                  color={colors.error}
                />
              </View>

              <Text style={styles.dataText}>
                {item}
              </Text>
            </View>
          ))}
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.label}>
            {t.password}
          </Text>

          <View style={styles.inputWrapper}>
            <Ionicons
              name="lock-closed-outline"
              size={21}
              color={colors.textGray}
            />

            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder={t.placeholder}
              placeholderTextColor={colors.textLight}
              secureTextEntry={!passwordVisible}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!deleting}
              maxLength={4096}
              accessibilityLabel={t.password}
            />

            <TouchableOpacity
              disabled={deleting}
              onPress={() =>
                setPasswordVisible(previous => !previous)
              }
            >
              <Ionicons
                name={
                  passwordVisible
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={22}
                color={colors.textGray}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.confirmationRow}
            onPress={() =>
              setConfirmed(previous => !previous)
            }
            disabled={deleting}
            activeOpacity={0.7}
            accessibilityRole="checkbox"
            accessibilityState={{
              checked: confirmed,
              disabled: deleting,
            }}
          >
            <View
              style={[
                styles.checkbox,
                confirmed && styles.checkboxChecked,
              ]}
            >
              {confirmed && (
                <Ionicons
                  name="checkmark"
                  size={18}
                  color="#FFFFFF"
                />
              )}
            </View>

            <Text style={styles.confirmationText}>
              {t.confirmation}
            </Text>
          </TouchableOpacity>

          <View style={styles.warningBox}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={colors.textGray}
            />

            <Text style={styles.warningText}>
              {t.warning}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.deleteButton,
              !canDelete && styles.disabled,
            ]}
            onPress={handleDelete}
            disabled={!canDelete}
            activeOpacity={0.8}
          >
            {deleting ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Ionicons
                name="trash-outline"
                size={20}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.deleteText}>
              {deleting ? t.deleting : t.delete}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleBack}
            disabled={deleting}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelText}>
              {t.cancel}
            </Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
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
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: colors.textDark,
      textAlign: 'center',
      marginHorizontal: 8,
    },
    headerSpacer: {
      width: 40,
      height: 40,
    },
    scroll: {
      paddingHorizontal: 16,
    },
    hero: {
      alignItems: 'center',
      paddingTop: 24,
      paddingBottom: 28,
      paddingHorizontal: 12,
    },
    heroIcon: {
      width: 88,
      height: 88,
      borderRadius: 28,
      backgroundColor: colors.error + '15',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },
    heroTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: colors.textDark,
      textAlign: 'center',
    },
    description: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textGray,
      textAlign: 'center',
      marginTop: 10,
    },
    dataCard: {
      padding: 16,
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.textDark,
      marginBottom: 10,
    },
    dataRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    lastRow: {
      borderBottomWidth: 0,
    },
    dataIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: colors.error + '10',
      alignItems: 'center',
      justifyContent: 'center',
    },
    dataText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 21,
      color: colors.textDark,
    },
    formCard: {
      padding: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textDark,
      marginBottom: 10,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 54,
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      backgroundColor: colors.background,
      paddingHorizontal: 14,
    },
    input: {
      flex: 1,
      fontSize: 15,
      color: colors.textDark,
      paddingVertical: 14,
    },
    confirmationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 20,
    },
    checkbox: {
      width: 25,
      height: 25,
      borderRadius: 7,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxChecked: {
      backgroundColor: colors.error,
      borderColor: colors.error,
    },
    confirmationText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: colors.textDark,
    },
    warningBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      padding: 13,
      backgroundColor: colors.background,
      borderRadius: 12,
      marginBottom: 18,
    },
    warningText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 19,
      color: colors.textGray,
    },
    deleteButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      minHeight: 54,
      padding: 14,
      backgroundColor: '#C62828',
      borderRadius: 13,
    },
    deleteText: {
      flexShrink: 1,
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
      textAlign: 'center',
    },
    disabled: {
      opacity: 0.45,
    },
    cancelButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
      marginTop: 10,
      borderRadius: 13,
      backgroundColor: colors.background,
    },
    cancelText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.textDark,
    },
  });
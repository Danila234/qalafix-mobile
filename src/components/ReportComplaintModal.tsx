import {
    COMPLAINT_REASONS,
    getReportComplaint,
    MAX_COMPLAINT_DETAILS_LENGTH,
    submitReportComplaint,
    type ComplaintReason,
} from '@/services/reportComplaintStorage';
import { useSettings } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Keyboard,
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
    button: 'Пожаловаться',
    buttonDescription: 'Сообщить о нарушении',
    submittedDescription: 'Повторная отправка недоступна',
    title: 'Жалоба на обращение',
    subtitle: 'Укажите причину жалобы',
    spam: 'Спам или реклама',
    false_information: 'Недостоверная информация',
    offensive: 'Оскорбительное содержание',
    inappropriate_photo: 'Неприемлемая фотография',
    duplicate: 'Дублирование обращения',
    privacy: 'Нарушение конфиденциальности',
    other: 'Другая причина',
    details: 'Дополнительная информация',
    placeholder: 'Опишите причину жалобы...',
    optional: 'Необязательно',
    send: 'Отправить жалобу',
    cancel: 'Отмена',
    sent: 'Жалоба отправлена',
    success: 'Администрация рассмотрит вашу жалобу. Статус можно проверить в разделе «Мои жалобы» в профиле.',
    anonymous: 'Автор обращения не увидит, кто отправил жалобу.',
    error: 'Не удалось отправить жалобу. Попробуйте снова.',
    loadError: 'Не удалось проверить наличие жалобы.',
    checking: 'Проверка...',
    retry: 'Повторить',
    close: 'Закрыть',
  },
  kk: {
    button: 'Шағымдану',
    buttonDescription: 'Бұзушылық туралы хабарлау',
    submittedDescription: 'Қайта жіберу мүмкін емес',
    title: 'Өтінішке шағым',
    subtitle: 'Шағымның себебін көрсетіңіз',
    spam: 'Спам немесе жарнама',
    false_information: 'Жалған ақпарат',
    offensive: 'Қорлайтын мазмұн',
    inappropriate_photo: 'Орынсыз фотосурет',
    duplicate: 'Қайталанған өтініш',
    privacy: 'Құпиялылықты бұзу',
    other: 'Басқа себеп',
    details: 'Қосымша ақпарат',
    placeholder: 'Шағымның себебін сипаттаңыз...',
    optional: 'Міндетті емес',
    send: 'Шағым жіберу',
    cancel: 'Бас тарту',
    sent: 'Шағым жіберілді',
    success: 'Әкімшілік шағымыңызды қарайды. Мәртебесін профильдегі «Менің шағымдарым» бөлімінен тексере аласыз.',
    anonymous: 'Өтініш авторы шағымды кім жібергенін көрмейді.',
    error: 'Шағымды жіберу мүмкін болмады. Қайталап көріңіз.',
    loadError: 'Шағымның бар-жоғын тексеру мүмкін болмады.',
    checking: 'Тексерілуде...',
    retry: 'Қайталау',
    close: 'Жабу',
  },
  en: {
    button: 'Report',
    buttonDescription: 'Report a violation',
    submittedDescription: 'Duplicate complaints are not allowed',
    title: 'Report a complaint',
    subtitle: 'Select a reason for your complaint',
    spam: 'Spam or advertising',
    false_information: 'False information',
    offensive: 'Offensive content',
    inappropriate_photo: 'Inappropriate photo',
    duplicate: 'Duplicate report',
    privacy: 'Privacy violation',
    other: 'Other reason',
    details: 'Additional information',
    placeholder: 'Describe your complaint...',
    optional: 'Optional',
    send: 'Submit complaint',
    cancel: 'Cancel',
    sent: 'Complaint submitted',
    success: 'The administration will review your complaint. You can check its status in the My complaints section of your profile.',
    anonymous: 'The report author will not see who submitted the complaint.',
    error: 'Unable to submit the complaint. Please try again.',
    loadError: 'Unable to check for an existing complaint.',
    checking: 'Checking...',
    retry: 'Retry',
    close: 'Close',
  },
};

type Props = {
  reportId: string;
  disabled?: boolean;
};

export default function ReportComplaintModal({
  reportId,
  disabled = false,
}: Props) {
  const { colors, language } = useSettings();
  const insets = useSafeAreaInsets();
  const t = translations[language];

  const [visible, setVisible] = useState(false);
  const [reason, setReason] =
    useState<ComplaintReason | null>(null);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [sending, setSending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  const mountedRef = useRef(true);
  const busyRef = useRef(false);
  const reportIdRef = useRef(reportId);
  const versionRef = useRef(0);

  reportIdRef.current = reportId;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      versionRef.current += 1;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const version = ++versionRef.current;

    busyRef.current = false;

    setSubmitted(false);
    setVerified(false);
    setVisible(false);
    setChecking(false);
    setSending(false);
    setReason(null);
    setDetails('');
    setError('');

    getReportComplaint(reportId)
      .then(complaint => {
        if (
          active &&
          mountedRef.current &&
          versionRef.current === version &&
          reportIdRef.current === reportId
        ) {
          if (complaint) {
            setSubmitted(true);
          }
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [reportId]);

  const detailsLength = Array.from(details).length;

  const canSend =
    reason !== null &&
    detailsLength <= MAX_COMPLAINT_DETAILS_LENGTH &&
    verified &&
    !sending &&
    !checking &&
    !submitted &&
    !disabled;

  const checkComplaint = async () => {
    if (
      disabled ||
      busyRef.current ||
      submitted
    ) {
      return;
    }

    const expectedReportId = reportId;
    const version = versionRef.current;

    const isCurrent = () =>
      mountedRef.current &&
      reportIdRef.current === expectedReportId &&
      versionRef.current === version;

    busyRef.current = true;

    setChecking(true);
    setVerified(false);
    setError('');

    try {
      const complaint =
        await getReportComplaint(expectedReportId);

      if (!isCurrent()) {
        return;
      }

      if (complaint) {
        setSubmitted(true);
      } else {
        setVerified(true);
      }
    } catch {
      if (isCurrent()) {
        setError(t.loadError);
      }
    } finally {
      if (isCurrent()) {
        busyRef.current = false;
        setChecking(false);
      }
    }
  };

  const open = async () => {
    if (
      disabled ||
      busyRef.current ||
      submitted
    ) {
      return;
    }

    setReason(null);
    setDetails('');
    setError('');
    setVerified(false);
    setVisible(true);

    await checkComplaint();
  };

  const close = () => {
    if (busyRef.current) {
      return;
    }

    Keyboard.dismiss();

    setVisible(false);
    setReason(null);
    setDetails('');
    setError('');
    setVerified(false);
  };

  const submit = async () => {
    if (
      !canSend ||
      !reason ||
      busyRef.current
    ) {
      return;
    }

    const expectedReportId = reportId;
    const version = versionRef.current;

    const isCurrent = () =>
      mountedRef.current &&
      reportIdRef.current === expectedReportId &&
      versionRef.current === version;

    busyRef.current = true;

    setSending(true);
    setError('');

    Keyboard.dismiss();

    try {
      await submitReportComplaint(
        expectedReportId,
        reason,
        details
      );

      if (isCurrent()) {
        setSubmitted(true);
        setDetails('');
        setReason(null);
      }
    } catch (submitError) {
      if (!isCurrent()) {
        return;
      }

      if (
        submitError instanceof Error &&
        submitError.message ===
          'COMPLAINT_ALREADY_EXISTS'
      ) {
        setSubmitted(true);
        setDetails('');
        setReason(null);
      } else {
        setError(t.error);
      }
    } finally {
      if (isCurrent()) {
        busyRef.current = false;
        setSending(false);
      }
    }
  };

  const triggerColor = submitted
    ? colors.success
    : colors.error;

  const triggerDisabled =
    disabled ||
    submitted ||
    checking ||
    sending;

  return (
    <>
      <TouchableOpacity
        style={[
          styles.trigger,
          {
            backgroundColor: triggerColor + '0D',
            borderColor: triggerColor + '45',
            opacity:
              disabled && !submitted
                ? 0.5
                : 1,
          },
        ]}
        disabled={triggerDisabled}
        onPress={() => void open()}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={
          submitted ? t.sent : t.button
        }
        accessibilityHint={
          submitted
            ? t.submittedDescription
            : t.buttonDescription
        }
        accessibilityState={{
          disabled: triggerDisabled,
          busy: checking || sending,
        }}
      >
        <View
          style={[
            styles.triggerIcon,
            {
              backgroundColor:
                triggerColor + '18',
            },
          ]}
        >
          <Ionicons
            name={
              submitted
                ? 'checkmark-circle-outline'
                : 'flag-outline'
            }
            size={24}
            color={triggerColor}
          />
        </View>

        <View style={styles.triggerContent}>
          <Text
            style={[
              styles.triggerText,
              {
                color: triggerColor,
              },
            ]}
          >
            {submitted ? t.sent : t.button}
          </Text>

          <Text
            style={[
              styles.triggerDescription,
              {
                color: colors.textGray,
              },
            ]}
          >
            {submitted
              ? t.submittedDescription
              : t.buttonDescription}
          </Text>
        </View>

        {checking || sending ? (
          <ActivityIndicator
            size="small"
            color={triggerColor}
          />
        ) : (
          <Ionicons
            name={
              submitted
                ? 'checkmark'
                : 'chevron-forward'
            }
            size={20}
            color={triggerColor}
          />
        )}
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={close}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
        >
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.white,
                paddingBottom: Math.max(
                  insets.bottom,
                  20
                ),
              },
            ]}
          >
            <View
              style={[
                styles.handle,
                {
                  backgroundColor: colors.border,
                },
              ]}
            />

            <View style={styles.header}>
              <View
                style={[
                  styles.headerIcon,
                  {
                    backgroundColor:
                      colors.error + '15',
                  },
                ]}
              >
                <Ionicons
                  name="flag-outline"
                  size={24}
                  color={colors.error}
                />
              </View>

              <Text
                style={[
                  styles.title,
                  {
                    color: colors.textDark,
                  },
                ]}
              >
                {t.title}
              </Text>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={close}
                disabled={sending || checking}
                accessibilityLabel={t.close}
                accessibilityRole="button"
                hitSlop={10}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={colors.textGray}
                />
              </TouchableOpacity>
            </View>

            {checking ? (
              <View style={styles.loadingContent}>
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                />

                <Text
                  style={[
                    styles.loadingText,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {t.checking}
                </Text>
              </View>
            ) : submitted ? (
              <View style={styles.successContent}>
                <View
                  style={[
                    styles.successIcon,
                    {
                      backgroundColor:
                        colors.success + '15',
                    },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={64}
                    color={colors.success}
                  />
                </View>

                <Text
                  style={[
                    styles.successTitle,
                    {
                      color: colors.textDark,
                    },
                  ]}
                >
                  {t.sent}
                </Text>

                <Text
                  style={[
                    styles.successText,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {t.success}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    {
                      backgroundColor:
                        colors.primary,
                      alignSelf: 'stretch',
                    },
                  ]}
                  onPress={close}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.submitText,
                      {
                        color: colors.onPrimary,
                      },
                    ]}
                  >
                    {t.close}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : !verified ? (
              <View style={styles.verificationError}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={48}
                  color={colors.error}
                />

                <Text
                  style={[
                    styles.verificationErrorText,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {error || t.loadError}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    {
                      backgroundColor:
                        colors.primary,
                      alignSelf: 'stretch',
                      opacity: disabled ? 0.5 : 1,
                    },
                  ]}
                  disabled={disabled}
                  onPress={() =>
                    void checkComplaint()
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={20}
                    color={colors.onPrimary}
                  />

                  <Text
                    style={[
                      styles.submitText,
                      {
                        color: colors.onPrimary,
                      },
                    ]}
                  >
                    {t.retry}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={close}
                >
                  <Text
                    style={[
                      styles.cancelText,
                      {
                        color: colors.textGray,
                      },
                    ]}
                  >
                    {t.cancel}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                <Text
                  style={[
                    styles.subtitle,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {t.subtitle}
                </Text>

                <View style={styles.reasons}>
                  {COMPLAINT_REASONS.map(item => {
                    const selected = reason === item;

                    return (
                      <TouchableOpacity
                        key={item}
                        disabled={sending || disabled}
                        onPress={() => {
                          setReason(item);
                          setError('');
                        }}
                        activeOpacity={0.8}
                        accessibilityRole="radio"
                        accessibilityState={{
                          checked: selected,
                          disabled:
                            sending || disabled,
                        }}
                        style={[
                          styles.reasonRow,
                          {
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                            backgroundColor: selected
                              ? colors.primary + '0D'
                              : colors.white,
                          },
                        ]}
                      >
                        <Ionicons
                          name={
                            selected
                              ? 'radio-button-on'
                              : 'radio-button-off'
                          }
                          size={22}
                          color={
                            selected
                              ? colors.primary
                              : colors.textLight
                          }
                        />

                        <Text
                          style={[
                            styles.reasonText,
                            {
                              color: selected
                                ? colors.primary
                                : colors.textDark,
                            },
                          ]}
                        >
                          {t[item]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.detailsHeader}>
                  <Text
                    style={[
                      styles.detailsLabel,
                      {
                        color: colors.textDark,
                      },
                    ]}
                  >
                    {t.details}
                  </Text>

                  <Text
                    style={[
                      styles.optional,
                      {
                        color: colors.textGray,
                      },
                    ]}
                  >
                    {t.optional}
                  </Text>
                </View>

                <TextInput
                  value={details}
                  onChangeText={value =>
                    setDetails(
                      Array.from(value)
                        .slice(
                          0,
                          MAX_COMPLAINT_DETAILS_LENGTH
                        )
                        .join('')
                    )
                  }
                  editable={!sending && !disabled}
                  placeholder={t.placeholder}
                  placeholderTextColor={colors.textLight}
                  multiline
                  textAlignVertical="top"
                  style={[
                    styles.input,
                    {
                      color: colors.textDark,
                      backgroundColor:
                        colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.counter,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {detailsLength}/
                  {MAX_COMPLAINT_DETAILS_LENGTH}
                </Text>

                <View
                  style={[
                    styles.privacyRow,
                    {
                      backgroundColor:
                        colors.primary + '0D',
                    },
                  ]}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={21}
                    color={colors.primary}
                  />

                  <Text
                    style={[
                      styles.privacyText,
                      {
                        color: colors.textGray,
                      },
                    ]}
                  >
                    {t.anonymous}
                  </Text>
                </View>

                {Boolean(error) && (
                  <View
                    style={[
                      styles.errorContainer,
                      {
                        backgroundColor:
                          colors.error + '12',
                      },
                    ]}
                  >
                    <Ionicons
                      name="alert-circle-outline"
                      size={20}
                      color={colors.error}
                    />

                    <Text
                      style={[
                        styles.error,
                        {
                          color: colors.error,
                        },
                      ]}
                    >
                      {error}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  disabled={!canSend}
                  onPress={() => void submit()}
                  activeOpacity={0.85}
                  style={[
                    styles.submitButton,
                    {
                      backgroundColor: colors.primary,
                      opacity: canSend ? 1 : 0.5,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: !canSend,
                    busy: sending,
                  }}
                >
                  {sending ? (
                    <ActivityIndicator
                      color={colors.onPrimary}
                    />
                  ) : (
                    <>
                      <Ionicons
                        name="flag-outline"
                        size={20}
                        color={colors.onPrimary}
                      />

                      <Text
                        style={[
                          styles.submitText,
                          {
                            color: colors.onPrimary,
                          },
                        ]}
                      >
                        {t.send}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={close}
                  disabled={sending}
                >
                  <Text
                    style={[
                      styles.cancelText,
                      {
                        color: colors.textGray,
                      },
                    ]}
                  >
                    {t.cancel}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    width: '100%',
    minHeight: 76,
    marginTop: 14,
    marginBottom: 4,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  triggerIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  triggerContent: {
    flex: 1,
    gap: 4,
  },

  triggerText: {
    fontSize: 15,
    fontWeight: '700',
  },

  triggerDescription: {
    fontSize: 12,
    lineHeight: 17,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },

  sheet: {
    maxHeight: '92%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 10,
    paddingHorizontal: 20,
  },

  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },

  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
  },

  closeButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  subtitle: {
    fontSize: 14,
    marginBottom: 14,
  },

  reasons: {
    gap: 8,
  },

  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 13,
    gap: 10,
    minHeight: 48,
  },

  reasonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },

  detailsHeader: {
    marginTop: 20,
    marginBottom: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },

  detailsLabel: {
    fontSize: 14,
    fontWeight: '600',
  },

  optional: {
    fontSize: 12,
  },

  input: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
    lineHeight: 20,
  },

  counter: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 6,
  },

  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 16,
    marginBottom: 16,
    padding: 13,
    borderRadius: 12,
  },

  privacyText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

  submitButton: {
    minHeight: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },

  submitText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },

  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },

  cancelText: {
    fontSize: 14,
    fontWeight: '500',
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  error: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },

  loadingContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 40,
  },

  loadingText: {
    fontSize: 14,
  },

  verificationError: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 20,
  },

  verificationErrorText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 8,
  },

  successContent: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 20,
  },

  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },

  successTitle: {
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },

  successText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 10,
  },
});
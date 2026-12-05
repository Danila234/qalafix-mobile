import { useSettings } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export type QalaAlertType =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'confirm'
  | 'delete'
  | 'logout'
  | 'question';

export type QalaAlertButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
};

export type QalaAlertOptions = {
  title: string;
  message?: string;
  type?: QalaAlertType;
  buttons?: QalaAlertButton[];
  cancelable?: boolean;
  onDismiss?: () => void;
};

type Props = {
  visible: boolean;
  options: QalaAlertOptions;
  onClose: () => void;
  onAction: (button: QalaAlertButton) => void;
};

const translations = {
  ru: {
    ok: 'Понятно',
  },
  kk: {
    ok: 'Түсінікті',
  },
  en: {
    ok: 'OK',
  },
};

export default function QalaAlert({
  visible,
  options,
  onClose,
  onAction,
}: Props) {
  const { colors, language, isDark } = useSettings();

  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.88)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (!visible) return;

    opacity.setValue(0);
    scale.setValue(0.88);
    translateY.setValue(20);

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 8,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 90,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [visible, options, opacity, scale, translateY]);

  const blue = {
    color: isDark ? '#82B8FF' : '#1565C0',
    background: isDark ? '#192E49' : '#E3EFFF',
    circle: isDark ? '#25466D' : '#C9DFFF',
    button: isDark ? '#64A5F5' : '#1565C0',
    buttonText: isDark ? '#10243A' : '#FFFFFF',
  };

  const red = {
    color: isDark ? '#FF8585' : '#C62828',
    background: isDark ? '#382329' : '#FDE8E8',
    circle: isDark ? '#553039' : '#F9CBCD',
    button: '#C62828',
    buttonText: '#FFFFFF',
  };

  const green = {
    color: isDark ? '#81D99B' : '#2E7D32',
    background: isDark ? '#19382A' : '#E5F5E9',
    circle: isDark ? '#28523B' : '#C8EBD1',
    button: '#2E7D32',
    buttonText: '#FFFFFF',
  };

  const orange = {
    color: isDark ? '#FFC478' : '#C66A09',
    background: isDark ? '#3C2E1D' : '#FFF1DB',
    circle: isDark ? '#584124' : '#FFE0AD',
    button: '#B85C00',
    buttonText: '#FFFFFF',
  };

  const typeConfig = {
    info: {
      ...blue,
      icon: 'information-circle-outline',
    },
    success: {
      ...green,
      icon: 'checkmark-circle-outline',
    },
    warning: {
      ...orange,
      icon: 'warning-outline',
    },
    error: {
      ...red,
      icon: 'alert-circle-outline',
    },
    confirm: {
      ...blue,
      icon: 'shield-checkmark-outline',
    },
    delete: {
      ...red,
      icon: 'trash-outline',
    },
    logout: {
      ...red,
      icon: 'log-out-outline',
    },
    question: {
      ...blue,
      icon: 'help-circle-outline',
    },
  } as const;

  const config = typeConfig[options.type ?? 'info'];

  const buttons: QalaAlertButton[] =
    options.buttons?.length
      ? options.buttons
      : [
          {
            text: translations[language].ok,
            style: 'default',
          },
        ];

  const orderedButtons = [
    ...buttons.filter(
      (button) => button.style !== 'cancel'
    ),
    ...buttons.filter(
      (button) => button.style === 'cancel'
    ),
  ];

  const handleDismiss = () => {
    if (options.cancelable) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleDismiss}
    >
      <Animated.View
        style={[
          styles.overlay,
          {
            opacity,
            backgroundColor: isDark
              ? 'rgba(0,0,0,0.78)'
              : 'rgba(12,27,48,0.58)',
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleDismiss}
          accessible={false}
        />

        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.dialog,
            {
              backgroundColor: colors.white,
              borderColor: colors.border,
              transform: [
                { scale },
                { translateY },
              ],
            },
          ]}
        >
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.header,
                {
                  backgroundColor: config.background,
                },
              ]}
            >
              <View
                style={[
                  styles.decorationOne,
                  {
                    backgroundColor: config.circle,
                  },
                ]}
              />

              <View
                style={[
                  styles.decorationTwo,
                  {
                    backgroundColor: config.circle,
                  },
                ]}
              />

              <View
                style={[
                  styles.iconOuter,
                  {
                    backgroundColor: config.circle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconInner,
                    {
                      backgroundColor: isDark
                        ? config.background
                        : '#FFFFFF',
                    },
                  ]}
                >
                  <Ionicons
                    name={config.icon}
                    size={39}
                    color={config.color}
                  />
                </View>
              </View>

              <View
                style={[
                  styles.brandBadge,
                  {
                    backgroundColor: config.circle,
                  },
                ]}
              >
                <Ionicons
                  name="location"
                  size={13}
                  color={config.color}
                />

                <Text
                  style={[
                    styles.brandText,
                    {
                      color: config.color,
                    },
                  ]}
                >
                  QalaFix
                </Text>
              </View>
            </View>

            <View style={styles.content}>
              <Text
                accessibilityRole="header"
                style={[
                  styles.title,
                  {
                    color: colors.textDark,
                  },
                ]}
              >
                {options.title}
              </Text>

              {!!options.message && (
                <Text
                  style={[
                    styles.message,
                    {
                      color: colors.textGray,
                    },
                  ]}
                >
                  {options.message}
                </Text>
              )}

              <View style={styles.buttons}>
                {orderedButtons.map((button, index) => {
                  const isCancel =
                    button.style === 'cancel';

                  const isDestructive =
                    button.style === 'destructive';

                  const isSecondary =
                    !isCancel &&
                    !isDestructive &&
                    index > 0;

                  const backgroundColor = isCancel
                    ? colors.background
                    : isDestructive
                      ? red.button
                      : isSecondary
                        ? config.background
                        : config.button;

                  const textColor = isCancel
                    ? colors.textGray
                    : isDestructive
                      ? '#FFFFFF'
                      : isSecondary
                        ? config.color
                        : config.buttonText;

                  return (
                    <Pressable
                      key={`${button.text}-${index}`}
                      accessibilityRole="button"
                      accessibilityLabel={button.text}
                      onPress={() => onAction(button)}
                      style={({ pressed }) => [
                        styles.button,
                        {
                          backgroundColor,
                          borderColor: isCancel
                            ? colors.border
                            : 'transparent',
                          opacity: pressed ? 0.8 : 1,
                          transform: [
                            {
                              scale: pressed ? 0.97 : 1,
                            },
                          ],
                        },
                      ]}
                    >
                      {isDestructive && (
                        <Ionicons
                          name={
                            options.type === 'logout'
                              ? 'log-out-outline'
                              : 'trash-outline'
                          }
                          size={20}
                          color={textColor}
                        />
                      )}

                      <Text
                        style={[
                          styles.buttonText,
                          {
                            color: textColor,
                          },
                        ]}
                      >
                        {button.text}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 48,
  },

  dialog: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '100%',
    borderRadius: 30,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.25,
    shadowRadius: 24,
  },

  header: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 26,
    paddingBottom: 22,
    overflow: 'hidden',
  },

  decorationOne: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    top: -95,
    right: -40,
    opacity: 0.65,
  },

  decorationTwo: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    bottom: -85,
    left: -30,
    opacity: 0.65,
  },

  iconOuter: {
    width: 94,
    height: 94,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconInner: {
    width: 74,
    height: 74,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 14,
  },

  brandText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },

  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    alignItems: 'center',
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 29,
    textAlign: 'center',
  },

  message: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
  },

  buttons: {
    width: '100%',
    gap: 10,
    marginTop: 26,
  },

  button: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
  },

  buttonText: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
});
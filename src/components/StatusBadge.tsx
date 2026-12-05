import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  borderRadius,
  fontSize,
  useSettings,
} from '../theme';

const statusLabels = {
  ru: {
    new: 'Новое',
    in_progress: 'В работе',
    resolved: 'Решено',
    rejected: 'Отклонено',
  },
  kk: {
    new: 'Жаңа',
    in_progress: 'Орындалуда',
    resolved: 'Шешілді',
    rejected: 'Қабылданбады',
  },
  en: {
    new: 'New',
    in_progress: 'In progress',
    resolved: 'Resolved',
    rejected: 'Rejected',
  },
};

type Status = keyof typeof statusLabels.ru;

export default function StatusBadge({
  status,
}: {
  status: Status;
}) {
  const { colors, language } = useSettings();

  const statusColors = {
    new: colors.error,
    in_progress: colors.warning,
    resolved: colors.success,
    rejected: colors.textGray,
  };

  const color =
    statusColors[status] ?? colors.textGray;

  const label =
    statusLabels[language][status] ?? status;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: color + '20',
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.round,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
});
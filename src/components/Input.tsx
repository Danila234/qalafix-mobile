import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import {
  borderRadius,
  fontSize,
  spacing,
  useSettings,
} from '../theme';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
}

export default function Input({
  label,
  error,
  ...props
}: Props) {
  const { colors } = useSettings();

  return (
    <View style={styles.container}>
      {label && (
        <Text
          style={[
            styles.label,
            { color: colors.textGray },
          ]}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: colors.white,
            borderColor: error
              ? colors.error
              : colors.border,
          },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            { color: colors.textDark },
          ]}
          placeholderTextColor={colors.textLight}
          {...props}
        />
      </View>

      {error && (
        <Text
          style={[
            styles.error,
            { color: colors.error },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  inputWrapper: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  input: {
    paddingVertical: 14,
    fontSize: fontSize.md,
  },
  error: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
});
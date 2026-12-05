import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  borderRadius,
  spacing,
  useSettings,
} from '../theme';

export default function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const { colors } = useSettings();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.white,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
});
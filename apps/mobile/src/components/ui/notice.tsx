import Feather from '@expo/vector-icons/Feather';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = PropsWithChildren<{ tone: 'error' | 'success' }>;

export function Notice({ tone, children }: Props) {
  const isError = tone === 'error';
  const color = isError ? colors.error : colors.primaryDark;
  return (
    <View role={isError ? 'alert' : 'status'} style={[styles.box, isError && styles.error]}>
      <Feather name={isError ? 'alert-circle' : 'check-circle'} size={20} color={color} />
      <Text variant="label" style={[styles.text, { color }]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.input,
    backgroundColor: colors.greenLight,
  },
  error: { backgroundColor: colors.errorBg },
  text: { flex: 1 },
});

import Feather from '@expo/vector-icons/Feather';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = PropsWithChildren<{ tone: 'error' | 'success' | 'info' }>;

export function Notice({ tone, children }: Props) {
  const isError = tone === 'error';
  const color = isError ? colors.error : tone === 'info' ? colors.goldText : colors.primaryDark;
  return (
    <View role={isError ? 'alert' : 'status'} style={[styles.box, isError && styles.error, tone === 'info' && styles.info]}>
      <Feather name={isError ? 'alert-circle' : tone === 'info' ? 'info' : 'check-circle'} size={20} color={color} />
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
  info: { backgroundColor: colors.goldLight },
  text: { flex: 1 },
});

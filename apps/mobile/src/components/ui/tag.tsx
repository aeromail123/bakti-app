import { StyleSheet } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { Text } from './text';

/** Penanda status singkat, misalnya "Segera". */
export function Tag({ children }: { children: string }) {
  return (
    <Text variant="caption" style={styles.tag}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'center',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    color: colors.goldText,
    backgroundColor: colors.goldLight,
  },
});

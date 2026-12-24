import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { Button } from './button';
import { IconBadge, type IconName } from './icon-badge';
import { Text } from './text';

type Props = { icon: IconName; title: string; message: string; action?: { label: string; onPress: () => void } };

/** Tampilan seragam untuk keadaan kosong, gagal, atau belum tersedia. */
export function StateView({ icon, title, message, action }: Props) {
  return (
    <View style={styles.state}>
      <IconBadge name={icon} size={72} />
      <Text variant="subheading" style={styles.center}>
        {title}
      </Text>
      <Text style={[styles.center, styles.message]}>{message}</Text>
      {action && <Button variant="secondary" title={action.label} onPress={action.onPress} />}
    </View>
  );
}

export function LoadingView({ label }: { label: string }) {
  return (
    <View role="status" aria-label={label} style={styles.state}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  state: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
  center: { textAlign: 'center' },
  message: { maxWidth: 420, color: colors.textSecondary },
});

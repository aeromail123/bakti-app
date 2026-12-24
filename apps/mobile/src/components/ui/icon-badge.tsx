import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/constants/theme';

export type IconName = ComponentProps<typeof Feather>['name'];

/** Ikon di dalam kotak hijau lembut. */
export function IconBadge({ name, size = 44 }: { name: IconName; size?: number }) {
  return (
    <View style={[styles.badge, { width: size, height: size }]}>
      <Feather name={name} size={size * 0.48} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.input, backgroundColor: colors.greenLight },
});

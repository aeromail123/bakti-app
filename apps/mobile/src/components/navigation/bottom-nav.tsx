import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/constants/theme';

import type { NavItem } from './nav-items';
import { NavLink } from './nav-link';

export function BottomNav({ items }: { items: readonly NavItem[] }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View role="navigation" aria-label="Menu utama" style={[styles.bar, { paddingBottom: Math.max(bottom, spacing.sm) }]}>
      {items.map((item) => (
        <View key={item.href} style={styles.item}>
          <NavLink item={item} layout="stacked" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  item: { flex: 1 },
});

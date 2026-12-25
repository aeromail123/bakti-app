import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { colors, spacing } from '@/constants/theme';

import type { NavItem } from './nav-items';
import { NavLink } from './nav-link';

export function Sidebar({ items, compact }: { items: readonly NavItem[]; compact: boolean }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View role="navigation" aria-label="Menu utama" style={[styles.sidebar, { width: compact ? 236 : 264 }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: top + spacing.xl, paddingBottom: bottom + spacing.lg, paddingHorizontal: compact ? spacing.md : spacing.lg },
        ]}>
        <View style={styles.logo}>
          <Logo size={compact ? 30 : 34} direction="horizontal" color={colors.white} />
        </View>
        {items.map((item) => (
          <NavLink key={item.href} item={item} layout="inline" />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: { backgroundColor: colors.primaryDark },
  content: { gap: spacing.sm },
  logo: { alignItems: 'flex-start', paddingLeft: spacing.sm, marginBottom: spacing.xl },
});

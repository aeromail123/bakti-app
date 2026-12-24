import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { LogoMark } from '@/components/brand/logo-mark';
import { colors, spacing } from '@/constants/theme';

import type { NavItem } from './nav-items';
import { NavLink } from './nav-link';

export function Sidebar({ items, compact }: { items: readonly NavItem[]; compact: boolean }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View role="navigation" aria-label="Menu utama" style={[styles.sidebar, { width: compact ? 96 : 264 }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: top + spacing.xl, paddingBottom: bottom + spacing.lg, paddingHorizontal: compact ? spacing.sm : spacing.lg },
        ]}>
        <View style={compact ? styles.compactLogo : styles.logo}>
          {compact ? <LogoMark size={36} /> : <Logo size={34} direction="horizontal" />}
        </View>
        {items.map((item) => (
          <NavLink key={item.href} item={item} layout={compact ? 'stacked' : 'inline'} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: { borderRightWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  content: { gap: spacing.sm },
  logo: { alignItems: 'flex-start', paddingLeft: spacing.sm, marginBottom: spacing.xl },
  compactLogo: { alignItems: 'center', marginBottom: spacing.xl },
});

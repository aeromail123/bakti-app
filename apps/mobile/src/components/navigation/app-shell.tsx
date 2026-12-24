import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/lib/use-breakpoint';

import { BottomNav } from './bottom-nav';
import type { NavItem } from './nav-items';
import { Sidebar } from './sidebar';

/** Mobile: menu bawah. Tablet: menu samping ringkas. Desktop: menu samping lengkap. */
export function AppShell({ items, children }: { items: readonly NavItem[]; children: ReactNode }) {
  const breakpoint = useBreakpoint();
  const mobile = breakpoint === 'mobile';
  return (
    <View style={[styles.shell, !mobile && styles.row]}>
      {!mobile && <Sidebar items={items} compact={breakpoint === 'tablet'} />}
      <View role="main" style={styles.main}>
        {children}
      </View>
      {mobile && <BottomNav items={items} />}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.cream },
  row: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
});

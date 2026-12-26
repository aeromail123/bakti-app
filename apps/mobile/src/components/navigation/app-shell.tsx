import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/lib/use-breakpoint';

import { BottomNav } from './bottom-nav';
import { MAIN_NAV, WIDE_NAV, type NavItem } from './nav-items';
import { Sidebar } from './sidebar';

/** Mobile: menu bawah. Tablet dan desktop: menu samping. `items` mengganti menu utama, misalnya di panel pengelola. */
export function AppShell({ items, children }: { items?: readonly NavItem[]; children: ReactNode }) {
  const breakpoint = useBreakpoint();
  const mobile = breakpoint === 'mobile';
  return (
    <View style={[styles.shell, !mobile && styles.row]}>
      {!mobile && <Sidebar items={items ?? WIDE_NAV} compact={breakpoint === 'tablet'} />}
      <View role="main" style={styles.main}>
        {children}
      </View>
      {mobile && <BottomNav items={items ?? MAIN_NAV} />}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.cream },
  row: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
});

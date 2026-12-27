import { Slot, usePathname } from 'expo-router';
import { useEffect } from 'react';

import { AppShell } from '@/components/navigation/app-shell';
import { adminNav } from '@/components/navigation/nav-items';
import { OnboardingGate } from '@/features/account/components/onboarding-gate';
import { AccountProvider, useAccount } from '@/features/account/hooks/use-account';
import { MiniPlayer } from '@/features/murottal/mini-player';
import { player } from '@/features/murottal/player';

export default function Layout() {
  return (
    <AccountProvider>
      <OnboardingGate>
        <Shell />
      </OnboardingGate>
    </AccountProvider>
  );
}

function Shell() {
  const { summary } = useAccount();
  // Bacaan berhenti saat keluar dari akun, bukan saat berpindah halaman.
  useEffect(() => player.reset, []);
  const pathname = usePathname();
  const inAdmin = pathname.startsWith('/admin') && summary.permissions.length > 0;
  return (
    <AppShell items={inAdmin ? adminNav(summary.permissions) : undefined}>
      <Slot />
      {/* Di halaman pemutar tombolnya sudah ada. */}
      {pathname !== '/tools/murottal/player' && <MiniPlayer />}
    </AppShell>
  );
}

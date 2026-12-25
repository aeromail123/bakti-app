import { Slot, usePathname } from 'expo-router';

import { AppShell } from '@/components/navigation/app-shell';
import { adminNav } from '@/components/navigation/nav-items';
import { OnboardingGate } from '@/features/account/components/onboarding-gate';
import { AccountProvider, useAccount } from '@/features/account/hooks/use-account';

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
  const inAdmin = usePathname().startsWith('/admin') && summary.permissions.length > 0;
  return (
    <AppShell items={inAdmin ? adminNav(summary.permissions) : undefined}>
      <Slot />
    </AppShell>
  );
}

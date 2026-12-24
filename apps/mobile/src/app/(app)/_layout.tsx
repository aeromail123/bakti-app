import { Slot, usePathname } from 'expo-router';

import { AppShell } from '@/components/navigation/app-shell';
import { ADULT_NAV, adminNav, TEEN_NAV } from '@/components/navigation/nav-items';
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
    <AppShell items={inAdmin ? adminNav(summary.permissions) : summary.age_group === 'teen' ? TEEN_NAV : ADULT_NAV}>
      <Slot />
    </AppShell>
  );
}

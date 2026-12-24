import { Slot } from 'expo-router';

import { AppShell } from '@/components/navigation/app-shell';
import { ADULT_NAV } from '@/components/navigation/nav-items';
import { OnboardingGate } from '@/features/account/components/onboarding-gate';
import { AccountProvider } from '@/features/account/hooks/use-account';

export default function Layout() {
  return (
    <AccountProvider>
      <OnboardingGate>
        <AppShell items={ADULT_NAV}>
          <Slot />
        </AppShell>
      </OnboardingGate>
    </AccountProvider>
  );
}

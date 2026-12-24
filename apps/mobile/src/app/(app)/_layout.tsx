import { Slot } from 'expo-router';

import { AppShell } from '@/components/navigation/app-shell';
import { ADULT_NAV } from '@/components/navigation/nav-items';
import { ProfileProvider } from '@/features/profile/hooks/use-profile';

export default function Layout() {
  return (
    <ProfileProvider>
      <AppShell items={ADULT_NAV}>
        <Slot />
      </AppShell>
    </ProfileProvider>
  );
}

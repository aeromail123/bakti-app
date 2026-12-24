import type { PropsWithChildren } from 'react';

import { useAccount } from '../hooks/use-account';
import { OnboardingScreen } from '../screens/onboarding-screen';

/** Menahan aplikasi sampai tanggal lahir, onboarding, dan persetujuan dokumen lengkap. */
export function OnboardingGate({ children }: PropsWithChildren) {
  const { summary } = useAccount();
  const incomplete = !summary.onboarded || summary.age_group === null || summary.pending_documents.length > 0;
  return incomplete ? <OnboardingScreen /> : children;
}

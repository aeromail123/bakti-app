import type { PropsWithChildren } from 'react';

import { useAccount } from '../hooks/use-account';
import { BlockedAccountScreen } from './account-status';
import { OnboardingScreen } from '../screens/onboarding-screen';

/** Menahan aplikasi sampai tanggal lahir, onboarding, dan persetujuan dokumen lengkap. */
export function OnboardingGate({ children }: PropsWithChildren) {
  const { summary, reload } = useAccount();
  if (summary.suspended || summary.access_paused) {
    return <BlockedAccountScreen suspended={summary.suspended} onRetry={() => void reload()} />;
  }
  const incomplete = !summary.onboarded || summary.age_group === null || summary.pending_documents.length > 0;
  return incomplete ? <OnboardingScreen /> : children;
}

import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { useAuth } from '@/features/auth/hooks/use-auth';
import type { AccountSummary, Profile } from '@/types/database';

import { AccountErrorScreen, AccountLoadingScreen } from '../components/account-status';
import { fetchAccount, type Account } from '../services/account-service';

type AccountContextValue = {
  userId: string;
  email: string;
  profile: Profile;
  summary: AccountSummary;
  /** Memuat ulang setelah data berubah. */
  reload: () => Promise<void>;
};

const AccountContext = createContext<AccountContextValue | null>(null);

/** Memuat akun sekali untuk semua halaman setelah masuk. */
export function AccountProvider({ children }: PropsWithChildren) {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  const email = session?.user.email ?? '';
  const [account, setAccount] = useState<Account | null>(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    if (!userId) return;
    const result = await fetchAccount(userId);
    if (result) setAccount(result);
    setFailed(!result);
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah data diterima
    void reload();
  }, [reload]);

  const value = useMemo(() => account && { userId, email, ...account, reload }, [userId, email, account, reload]);

  if (!value) {
    return failed ? <AccountErrorScreen onRetry={() => (setFailed(false), void reload())} /> : <AccountLoadingScreen />;
  }
  return <AccountContext value={value}>{children}</AccountContext>;
}

export function useAccount() {
  const value = use(AccountContext);
  if (!value) throw new Error('useAccount harus dipakai di dalam <AccountProvider>.');
  return value;
}

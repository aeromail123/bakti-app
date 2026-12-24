import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { useAuth } from '@/features/auth/hooks/use-auth';
import type { Profile } from '@/types/database';

import { fetchProfile } from '../services/profile-service';

type ProfileContextValue = {
  userId: string;
  email: string;
  profile: Profile | null;
  failed: boolean;
  reload: () => void;
  setProfile: (profile: Profile) => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

/** Memuat profil sekali untuk semua halaman setelah masuk. */
export function ProfileProvider({ children }: PropsWithChildren) {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  const email = session?.user.email ?? '';
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const result = await fetchProfile(userId);
    setProfile(result);
    setFailed(!result);
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah data diterima
    void load();
  }, [load]);

  const reload = useCallback(() => {
    setFailed(false);
    void load();
  }, [load]);

  const value = useMemo(() => ({ userId, email, profile, failed, reload, setProfile }), [userId, email, profile, failed, reload]);
  return <ProfileContext value={value}>{children}</ProfileContext>;
}

export function useProfile() {
  const value = use(ProfileContext);
  if (!value) throw new Error('useProfile harus dipakai di dalam <ProfileProvider>.');
  return value;
}

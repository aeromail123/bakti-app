import type { ReactNode } from 'react';

import { LoadingView, StateView } from '@/components/ui/state-view';
import type { Profile } from '@/types/database';

import { useProfile } from './hooks/use-profile';

/** Menampilkan keadaan memuat/gagal, lalu isi halaman setelah profil tersedia. */
export function ProfileGate({ children }: { children: (profile: Profile) => ReactNode }) {
  const { profile, failed, reload } = useProfile();
  if (profile) return children(profile);
  if (failed) {
    return (
      <StateView
        icon="wifi-off"
        title="Profil belum bisa dimuat"
        message="Periksa koneksi internetmu, lalu coba lagi."
        action={{ label: 'Coba lagi', onPress: reload }}
      />
    );
  }
  return <LoadingView label="Memuat profil" />;
}

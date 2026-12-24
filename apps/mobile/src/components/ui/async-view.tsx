import type { ReactNode } from 'react';

import type { AsyncState } from '@/lib/use-async';

import { LoadingView, StateView } from './state-view';

/** Menangani keadaan memuat dan gagal, lalu menampilkan isi setelah data tersedia. */
export function AsyncView<T>({ state, children }: { state: AsyncState<T>; children: (data: T) => ReactNode }) {
  if (state.data !== null) return children(state.data);
  if (!state.failed) return <LoadingView label="Memuat" />;
  return (
    <StateView
      icon="wifi-off"
      title="Data belum bisa dimuat"
      message="Periksa koneksi internetmu, lalu coba lagi."
      action={{ label: 'Coba lagi', onPress: () => void state.reload() }}
    />
  );
}

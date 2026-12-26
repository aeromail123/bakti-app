import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { LoadingView, StateView } from '@/components/ui/state-view';

import { locationStore, type SavedLocation } from './location-store';
import { useLocationRefresh } from './use-location-refresh';

/** Menampilkan isi setelah lokasi diatur, atau mengajak pengguna mengaturnya. */
export function LocationGate({ purpose, children }: { purpose: string; children: (location: SavedLocation) => ReactNode }) {
  const router = useRouter();
  const { ready, value } = locationStore.use();
  useLocationRefresh();
  if (!ready) return <LoadingView label="Memuat lokasi" />;
  if (value) return children(value);
  return (
    <Card>
      <StateView
        icon="map-pin"
        title="Atur lokasimu dulu"
        message={`Lokasi dipakai untuk ${purpose}. Perhitungannya di perangkat ini, tidak dikirim ke server kami.`}
        action={{ label: 'Atur lokasi', onPress: () => router.navigate('/tools/location') }}
      />
    </Card>
  );
}

import { useEffect } from 'react';

import { detectLocation } from './location-service';
import { locationStore } from './location-store';

const STALE_MS = 30 * 60_000;

/** Memperbarui lokasi GPS yang sudah lama secara diam-diam, hanya bila izin sudah pernah diberikan. */
export function useLocationRefresh() {
  const { value } = locationStore.use();
  const refreshing = value?.source === 'gps' && value.savedAt;
  useEffect(() => {
    if (refreshing && Date.now() - refreshing > STALE_MS) void detectLocation({ ask: false });
  }, [refreshing]);
}

import { createDeviceStore, isRecord } from '@/lib/device-store';

/** Bacaan umum. Tulisan Arab dan artinya menyusul bersama Doa & Dzikir setelah ditinjau. */
export const PHRASES = ['Subhanallah', 'Alhamdulillah', 'Allahu Akbar', 'La ilaha illallah', 'Astaghfirullah', 'Shalawat'] as const;
export const TARGETS = [33, 100, null] as const;
export const MAX_COUNT = 100_000;

/** Hitungan yang sedang berjalan, disimpan di perangkat agar tidak hilang saat halaman ditutup. */
export type TasbihProgress = { userId: string; sessionId: string; dhikr: string; target: number | null; count: number; vibrate: boolean };

export const tasbihStore = createDeviceStore<TasbihProgress>('bakti.tasbih', (raw) =>
  isRecord(raw) && typeof raw.userId === 'string' && typeof raw.sessionId === 'string' && typeof raw.dhikr === 'string' && Number.isInteger(raw.count)
    ? (raw as TasbihProgress)
    : null,
);

/** UUID v4. Cukup unik untuk nomor sesi; bukan untuk keperluan keamanan. */
export const newSessionId = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const digit = Math.floor(Math.random() * 16);
    return (char === 'x' ? digit : (digit % 4) + 8).toString(16);
  });

export const startProgress = (userId: string): TasbihProgress => ({
  userId,
  sessionId: newSessionId(),
  dhikr: PHRASES[0],
  target: 33,
  count: 0,
  vibrate: true,
});

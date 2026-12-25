import { createDeviceStore, isRecord } from '@/lib/device-store';

import { DEFAULT_SETTINGS, METHODS, type PrayerSettings } from './prayer-times';

const store = createDeviceStore<PrayerSettings>('bakti.prayer', (raw) =>
  isRecord(raw) && typeof raw.method === 'string' && raw.method in METHODS && (raw.asr === 'shafi' || raw.asr === 'hanafi')
    ? (raw as PrayerSettings)
    : null,
);

export const usePrayerSettings = () => store.use().value ?? DEFAULT_SETTINGS;
export const savePrayerSettings = (settings: PrayerSettings) => store.set(settings);

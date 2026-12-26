import { createDeviceStore, isRecord } from '@/lib/device-store';

export type QuranSettings = { fontSize: number; showTranslation: boolean };
export const FONT_SIZES = [24, 28, 32, 38, 44] as const;
const DEFAULTS: QuranSettings = { fontSize: 32, showTranslation: true };

const store = createDeviceStore<QuranSettings>('bakti.quran.settings', (raw) =>
  isRecord(raw) && FONT_SIZES.some((size) => size === raw.fontSize) && typeof raw.showTranslation === 'boolean'
    ? { fontSize: Number(raw.fontSize), showTranslation: raw.showTranslation }
    : null,
);

export const useQuranSettings = () => store.use().value ?? DEFAULTS;
export const setQuranSettings = store.set;

import { createDeviceStore, isRecord } from '@/lib/device-store';

export type QuranSettings = { fontSize: number; translationSize: number; showTranslation: boolean };
export const FONT_SIZES = [24, 28, 32, 38, 44] as const;
export const TRANSLATION_SIZES = [14, 16, 18, 21, 24] as const;
const DEFAULTS: QuranSettings = { fontSize: 32, translationSize: 16, showTranslation: true };

/** Tiap nilai diperiksa sendiri, agar pengaturan lama tetap dipakai saat ada pilihan baru. */
const store = createDeviceStore<QuranSettings>('bakti.quran.settings', (raw) =>
  isRecord(raw)
    ? {
        fontSize: FONT_SIZES.find((size) => size === raw.fontSize) ?? DEFAULTS.fontSize,
        translationSize: TRANSLATION_SIZES.find((size) => size === raw.translationSize) ?? DEFAULTS.translationSize,
        showTranslation: typeof raw.showTranslation === 'boolean' ? raw.showTranslation : DEFAULTS.showTranslation,
      }
    : null,
);

export const useQuranSettings = () => store.use().value ?? DEFAULTS;
export const setQuranSettings = store.set;
export const translationStyle = (size: number) => ({ fontSize: size, lineHeight: Math.round(size * 1.55) });

/** Panduan tombol terbuka sampai pengguna menutupnya. */
const guideStore = createDeviceStore<boolean>('bakti.quran.guide', (raw) => (typeof raw === 'boolean' ? raw : null));
export function useGuideOpen() {
  const { ready, value } = guideStore.use();
  return { open: ready && (value ?? true), setOpen: guideStore.set };
}

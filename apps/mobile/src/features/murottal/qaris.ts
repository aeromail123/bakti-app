import { createDeviceStore } from '@/lib/device-store';
import { globalAyah, hasBasmalah, type AyahRef } from '@/features/quran/surahs';

/** Rekaman per ayat dari AlQuran.cloud. Alamatnya diperiksa satu per satu; tiap qari punya kualitas berbeda. */
export const QARIS = [
  { value: 'ar.alafasy', label: 'Mishary Rashid Alafasy', bitrate: 128 },
  { value: 'ar.husary', label: 'Mahmoud Khalil Al-Husary', bitrate: 128 },
  { value: 'ar.minshawi', label: 'Muhammad Siddiq Al-Minshawi', bitrate: 128 },
  { value: 'ar.mahermuaiqly', label: 'Maher Al-Muaiqly', bitrate: 128 },
  { value: 'ar.abdurrahmaansudais', label: 'Abdurrahman As-Sudais', bitrate: 64 },
] as const;
export type QariKey = (typeof QARIS)[number]['value'];

export const qariStore = createDeviceStore<QariKey>('bakti.murottal.qari', (raw) => QARIS.find((qari) => qari.value === raw)?.value ?? null);
export const findQari = (key: QariKey | null) => QARIS.find((qari) => qari.value === key) ?? QARIS[0];

/** Ayat 0 berarti basmalah pembuka, memakai rekaman Al-Fatihah ayat 1. */
export function audioUrl(qari: (typeof QARIS)[number], { surah, ayah }: AyahRef) {
  return `https://cdn.islamic.network/quran/audio/${qari.bitrate}/${qari.value}/${ayah === 0 ? 1 : globalAyah({ surah, ayah })}.mp3`;
}
export const firstAyah = (surah: number) => (hasBasmalah(surah) ? 0 : 1);

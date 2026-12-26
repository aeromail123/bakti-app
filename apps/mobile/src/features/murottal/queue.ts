import type { AyahRef } from '../quran/surahs.ts';

export type RepeatMode = 'off' | 'ayah' | 'surah';
type Step = { current: AyahRef; ayahs: number; repeat: RepeatMode; queue: readonly number[]; firstAyah: (surah: number) => number };

/** Yang diputar setelah satu ayat selesai: null berarti berhenti. */
export function afterAyah({ current, ayahs, repeat, queue, firstAyah }: Step): { next: AyahRef; queue: readonly number[] } | null {
  if (repeat === 'ayah') return { next: current, queue };
  if (current.ayah < ayahs) return { next: { ...current, ayah: current.ayah + 1 }, queue };
  if (repeat === 'surah') return { next: { ...current, ayah: firstAyah(current.surah) }, queue };
  const [surah, ...rest] = queue;
  return surah === undefined ? null : { next: { surah, ayah: firstAyah(surah) }, queue: rest };
}

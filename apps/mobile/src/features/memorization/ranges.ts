export type AyahRange = { surah: number; from: number; to: number };

/** Menggabungkan ayat berurutan menjadi rentang. Masukan harus urut surah lalu ayat. */
export function toRanges(ayahs: readonly { surah: number; ayah: number }[]): AyahRange[] {
  const ranges: AyahRange[] = [];
  for (const { surah, ayah } of ayahs) {
    const last = ranges.at(-1);
    if (last && last.surah === surah && last.to === ayah - 1) last.to = ayah;
    else ranges.push({ surah, from: ayah, to: ayah });
  }
  return ranges;
}

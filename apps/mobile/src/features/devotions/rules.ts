export type Devotion = {
  id: string;
  title: string;
  /** Null hanya untuk kata penyemangat. */
  arabic: string | null;
  latin: string | null;
  /** Null berarti artinya dimuat dari terjemahan ayat di `ayah`. */
  meaning: string | null;
  /** Mis. "Dibaca 3x". */
  note: string | null;
  source: string | null;
  /** Mis. "17:24"; seluruh ayat atau sebagiannya. */
  ayah: string | null;
  /** Kalimat singkat untuk Hikmah hari ini: intisari ayat, atau kata penyemangat bila `ayah` kosong. */
  quote: string | null;
};
export type DevotionCategory = { key: string; kind: 'dua' | 'dhikr'; name: string; items: string[] };
export type Decision = 'approved' | 'rejected';

/** Tanda petik, strip, dan huruf bergaris (ā, ḥ) diabaikan. */
const simplify = (text: string) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '');

export function searchDevotions<T extends Pick<Devotion, 'title' | 'latin' | 'meaning'>>(items: readonly T[], query: string): T[] {
  const words = simplify(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  return items.filter((item) => {
    const text = simplify(`${item.title} ${item.latin ?? ''} ${item.meaning ?? ''}`);
    return words.every((word) => text.includes(word));
  });
}

/** Berganti setiap hari secara berurutan, sama untuk semua orang pada tanggal yang sama. */
export function pickOfDay<T>(items: readonly T[], date: string): T | null {
  const day = Math.floor(Date.parse(date) / 86_400_000);
  return items[day % items.length] ?? null;
}

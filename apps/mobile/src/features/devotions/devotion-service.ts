import { unwrap, writeFailure } from '@/lib/db';
import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';

import library from './library.json';
import type { Decision, Devotion, DevotionCategory } from './rules';

const ITEMS = new Map((library.items as Devotion[]).map((item) => [item.id, item]));
const CATEGORIES = library.categories as DevotionCategory[];

export type ReviewedDevotion = Devotion & { decision: Decision | null; reviewNote: string };

/**
 * Pengguna biasa hanya melihat teks yang sudah disetujui guru. Tim konten melihat semuanya, begitu juga
 * semua pengguna di pratinjau (env.showUnreviewed), selalu dengan tanda "Belum diperiksa guru".
 */
export async function fetchDevotions(staff: boolean) {
  const [reviews, favorites] = await Promise.all([
    supabase.from('devotion_reviews').select('item_id, decision, note'),
    supabase.from('devotion_favorites').select('item_id').order('created_at', { ascending: false }),
  ]);
  const byId = new Map(unwrap(reviews).map((review) => [review.item_id, review]));
  const get = (id: string): ReviewedDevotion[] => {
    const item = ITEMS.get(id);
    const review = byId.get(id);
    if (!item || (review?.decision !== 'approved' && !staff && !env.showUnreviewed)) return [];
    return [{ ...item, decision: review?.decision ?? null, reviewNote: review?.note ?? '' }];
  };
  return {
    categories: CATEGORIES.map((category) => ({ ...category, items: category.items.flatMap(get) })).filter((category) => category.items.length > 0),
    wisdom: library.wisdom.flatMap(get),
    all: [...ITEMS.keys()].flatMap(get),
    favorites: unwrap(favorites).flatMap((favorite) => get(favorite.item_id)),
  };
}
export type Devotions = Awaited<ReturnType<typeof fetchDevotions>>;

export async function setFavorite(userId: string, itemId: string, favorite: boolean) {
  const favorites = supabase.from('devotion_favorites');
  return writeFailure(favorite ? await favorites.insert({ item_id: itemId }) : await favorites.delete().match({ user_id: userId, item_id: itemId }));
}

export const reviewDevotion = async (itemId: string, decision: Decision, note: string) =>
  writeFailure(await supabase.rpc('review_devotion', { p_item_id: itemId, p_decision: decision, p_note: note }), {
    NOTE_REQUIRED: 'Tulis catatan tentang yang perlu diperbaiki.',
    FORBIDDEN: 'Hanya peninjau konten yang bisa melakukan ini.',
  });

const meanings = new Map<string, string>();
/** Terjemahan Kemenag untuk satu ayat, dari AlQuran.cloud. Tidak disimpan karena izin menyebarkannya belum ada. */
export async function fetchAyahMeaning(ayah: string): Promise<string> {
  const cached = meanings.get(ayah);
  if (cached) return cached;
  const response = await fetch(`https://api.alquran.cloud/v1/ayah/${ayah}/id.indonesian`);
  if (!response.ok) throw new Error('Arti gagal dimuat');
  const { data } = (await response.json()) as { data?: { text?: string; numberInSurah?: number; surah?: { number?: number } } };
  if (!data?.text || `${data.surah?.number}:${data.numberInSurah}` !== ayah) throw new Error('Arti tidak cocok');
  meanings.set(ayah, data.text);
  return data.text;
}

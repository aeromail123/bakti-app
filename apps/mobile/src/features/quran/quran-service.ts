import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';

import type { AyahRef } from './surahs';

const TRANSLATION_API = 'https://api.alquran.cloud/v1/surah';
const translations = new Map<number, string[]>();

/**
 * Terjemahan Kementerian Agama RI, diambil dari AlQuran.cloud saat dibaca dan TIDAK disimpan di kode atau
 * database kita, karena izin menyebarkannya belum ada (menunggu jawaban LPMQ).
 */
export async function fetchTranslation(surah: number, ayahs: number): Promise<string[]> {
  const cached = translations.get(surah);
  if (cached) return cached;
  const response = await fetch(`${TRANSLATION_API}/${surah}/id.indonesian`);
  if (!response.ok) throw new Error('Terjemahan gagal dimuat');
  const body = (await response.json()) as { data?: { ayahs?: { numberInSurah: number; text: string }[] } };
  const list = body.data?.ayahs ?? [];
  // Lebih baik tidak tampil daripada terjemahan bergeser ke ayat lain.
  if (list.length !== ayahs || list.some((item, index) => item.numberInSurah !== index + 1 || !item.text)) throw new Error('Terjemahan tidak lengkap');
  const texts = list.map((item) => item.text);
  translations.set(surah, texts);
  return texts;
}

export const fetchBookmarks = async () =>
  unwrap(await supabase.from('quran_bookmarks').select('surah, ayah').order('created_at', { ascending: false }).limit(500));
/** Dibungkus agar "belum pernah membaca" berbeda dari "belum dimuat". */
export async function fetchLastRead() {
  const { data, error } = await supabase.from('quran_last_read').select('surah, ayah').maybeSingle();
  if (error) throw error;
  return { lastRead: data };
}

export const setLastRead = async ({ surah, ayah }: AyahRef) =>
  writeFailure(await supabase.from('quran_last_read').upsert({ surah, ayah }, { onConflict: 'user_id' }));

export async function setBookmark(userId: string, { surah, ayah }: AyahRef, saved: boolean) {
  const bookmarks = supabase.from('quran_bookmarks');
  return writeFailure(saved ? await bookmarks.insert({ surah, ayah }) : await bookmarks.delete().match({ user_id: userId, surah, ayah }));
}

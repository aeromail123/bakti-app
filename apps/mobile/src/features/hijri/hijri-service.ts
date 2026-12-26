import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { HijriMonth } from '@/types/database';

const MESSAGES: Record<string, string> = {
  HIJRI_LENGTH: 'Tidak bisa: bulan Hijriah harus 29 atau 30 hari, sebelum dan sesudahnya.',
  HIJRI_GAP: 'Bulan sebelumnya belum diisi.',
};

export const fetchHijriMonths = async (): Promise<HijriMonth[]> =>
  unwrap(await supabase.from('hijri_months').select('hijri_year, hijri_month, starts_on').order('starts_on'));

export const moveHijriMonth = async ({ hijri_year, hijri_month }: HijriMonth, startsOn: string) =>
  writeFailure(await supabase.from('hijri_months').update({ starts_on: startsOn }).match({ hijri_year, hijri_month }), MESSAGES);

export const addHijriMonth = async (month: HijriMonth) => writeFailure(await supabase.from('hijri_months').insert(month), MESSAGES);

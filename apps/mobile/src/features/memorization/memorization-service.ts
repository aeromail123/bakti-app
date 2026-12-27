import type { AyahRef } from '@/features/quran/surahs';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { MemorizationKind } from '@/types/database';

import { toRanges } from './ranges';

export async function fetchOverview(today: string) {
  const [summary, goals, due, log, next] = await Promise.all([
    supabase.rpc('memorization_summary'),
    supabase.from('quran_goals').select('surah, target_date').order('target_date'),
    supabase.from('quran_memorization').select('surah, ayah').lte('next_review_on', today).order('surah').order('ayah').limit(500),
    supabase.from('quran_memorization_log').select('*').order('created_at', { ascending: false }).limit(20),
    supabase.from('quran_memorization').select('next_review_on').gt('next_review_on', today).order('next_review_on').limit(1),
  ]);
  return {
    memorized: new Map(unwrap(summary).map((row) => [row.surah, Number(row.memorized)])),
    goals: unwrap(goals),
    due: toRanges(unwrap(due)),
    log: unwrap(log),
    nextReview: unwrap(next)[0]?.next_review_on ?? null,
  };
}

export const fetchMemorized = async (surah: number) =>
  unwrap(await supabase.from('quran_memorization').select('ayah, next_review_on').eq('surah', surah).order('ayah'));
export async function fetchGoal(surah: number) {
  const { data, error } = await supabase.from('quran_goals').select('target_date').eq('surah', surah).maybeSingle();
  if (error) throw error;
  return data?.target_date ?? null;
}

export const recordMemorization = async (surah: number, from: number, to: number, kind: MemorizationKind, today: string) =>
  writeFailure(await supabase.rpc('record_memorization', { p_surah: surah, p_from: from, p_to: to, p_kind: kind, p_today: today }));
export const removeMemorized = async (userId: string, { surah, ayah }: AyahRef) =>
  writeFailure(await supabase.from('quran_memorization').delete().match({ user_id: userId, surah, ayah }));

export const saveGoal = async (surah: number, targetDate: string) =>
  writeFailure(await supabase.from('quran_goals').upsert({ surah, target_date: targetDate }, { onConflict: 'user_id,surah' }));
export const deleteGoal = async (userId: string, surah: number) => writeFailure(await supabase.from('quran_goals').delete().match({ user_id: userId, surah }));

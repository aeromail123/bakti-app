import { startOfMonth, startOfWeek } from '@/lib/date';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { Reflection, ReflectionAnswers, ReflectionKind } from '@/types/database';

export const KINDS = [
  { value: 'daily', label: 'Harian' },
  { value: 'gratitude', label: 'Syukur' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
] as const satisfies readonly { value: ReflectionKind; label: string }[];

type Question = { key: keyof ReflectionAnswers; label: string };
export const QUESTIONS: Record<ReflectionKind, Question[]> = {
  daily: [
    { key: 'good_deed', label: 'Kebaikan apa yang aku lakukan hari ini?' },
    { key: 'improve', label: 'Apa yang ingin aku perbaiki?' },
    { key: 'grateful', label: 'Apa yang aku syukuri hari ini?' },
    { key: 'plan', label: 'Apa targetku besok?' },
  ],
  gratitude: [{ key: 'grateful', label: 'Apa saja yang aku syukuri hari ini?' }],
  weekly: [
    { key: 'good_deed', label: 'Kebaikan apa yang paling berkesan pekan ini?' },
    { key: 'improve', label: 'Apa yang belum berjalan, dan apa penyebabnya?' },
    { key: 'grateful', label: 'Apa yang aku syukuri pekan ini?' },
    { key: 'plan', label: 'Satu hal yang ingin aku jaga pekan depan' },
  ],
  monthly: [
    { key: 'good_deed', label: 'Perubahan baik apa yang aku rasakan bulan ini?' },
    { key: 'improve', label: 'Apa yang ingin aku lakukan dengan cara berbeda?' },
    { key: 'grateful', label: 'Apa yang aku syukuri bulan ini?' },
    { key: 'plan', label: 'Apa arahku untuk bulan depan?' },
  ],
};
export const EMPTY_ANSWERS: ReflectionAnswers = { good_deed: '', improve: '', grateful: '', plan: '' };

/** Satu tulisan per hari, pekan, atau bulan. */
export const entryDate = (kind: ReflectionKind, today: string) =>
  kind === 'weekly' ? startOfWeek(today) : kind === 'monthly' ? startOfMonth(today) : today;

export const PAGE_SIZE = 20;
export const fetchEntries = async (kind: ReflectionKind, limit: number) =>
  unwrap(await supabase.from('reflections').select('*').eq('kind', kind).order('entry_date', { ascending: false }).limit(limit));

export async function findEntry(filter: { id: string } | { kind: ReflectionKind; entry_date: string }): Promise<{ entry: Reflection | null }> {
  const { data, error } = await supabase.from('reflections').select('*').match(filter).maybeSingle();
  if (error) throw error;
  return { entry: data };
}

export async function saveEntry(id: string | null, kind: ReflectionKind, date: string, answers: ReflectionAnswers) {
  const reflections = supabase.from('reflections');
  return writeFailure(id ? await reflections.update(answers).eq('id', id) : await reflections.insert({ ...answers, kind, entry_date: date }));
}

export const deleteEntry = async (id: string) => writeFailure(await supabase.from('reflections').delete().eq('id', id));

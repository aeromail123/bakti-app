import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { Habit, HabitFields } from '@/types/database';

export type HabitWithRecords = Habit & { doneOn: Set<string> };

/** Kebiasaan aktif beserta tanggal selesainya dalam rentang [from, until). */
export async function fetchHabits(from: string, until: string): Promise<HabitWithRecords[]> {
  const [habits, records] = await Promise.all([
    supabase.from('habits').select('*').is('archived_at', null).order('created_at'),
    supabase.from('habit_records').select('habit_id, done_on').gte('done_on', from).lt('done_on', until).limit(5000),
  ]);
  const dates = unwrap(records);
  return unwrap(habits).map((habit) => ({
    ...habit,
    doneOn: new Set(dates.filter((record) => record.habit_id === habit.id).map((record) => record.done_on)),
  }));
}

export async function setHabitDone(habitId: string, date: string, done: boolean) {
  const records = supabase.from('habit_records');
  return writeFailure(
    done
      ? await records.upsert({ habit_id: habitId, done_on: date }, { onConflict: 'habit_id,done_on', ignoreDuplicates: true })
      : await records.delete().eq('habit_id', habitId).eq('done_on', date),
  );
}

export async function saveHabit(id: string | null, fields: HabitFields) {
  const habits = supabase.from('habits');
  return writeFailure(id ? await habits.update(fields).eq('id', id) : await habits.insert(fields));
}

export const deleteHabit = async (id: string) => writeFailure(await supabase.from('habits').delete().eq('id', id));

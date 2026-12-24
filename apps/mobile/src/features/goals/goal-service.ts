import { startOfMonth, startOfWeek } from '@/lib/date';
import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { Goal, GoalPeriod } from '@/types/database';

export type GoalWithProgress = Goal & { amount: number };

export const PERIODS = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
] as const satisfies readonly { value: GoalPeriod; label: string }[];

/** Awal periode berjalan. Progres otomatis kembali ke nol saat periode berganti. */
export const periodStart = (period: GoalPeriod, today: string) =>
  period === 'daily' ? today : period === 'weekly' ? startOfWeek(today) : startOfMonth(today);

export async function fetchGoals(today: string): Promise<GoalWithProgress[]> {
  const starts = [...new Set(PERIODS.map(({ value }) => periodStart(value, today)))];
  const [goals, progress] = await Promise.all([
    supabase.from('goals').select('*').is('archived_at', null).order('created_at'),
    supabase.from('goal_progress').select('goal_id, period_start, amount').in('period_start', starts),
  ]);
  const amounts = unwrap(progress);
  return unwrap(goals).map((goal) => ({
    ...goal,
    amount: amounts.find((row) => row.goal_id === goal.id && row.period_start === periodStart(goal.period, today))?.amount ?? 0,
  }));
}

export const setGoalAmount = async (goal: Goal, amount: number, today: string) =>
  writeFailure(
    await supabase
      .from('goal_progress')
      .upsert({ goal_id: goal.id, period_start: periodStart(goal.period, today), amount }, { onConflict: 'goal_id,period_start' }),
  );

export const createGoal = async (fields: { title: string; period: GoalPeriod; target: number }) =>
  writeFailure(await supabase.from('goals').insert(fields));

export const updateGoal = async (id: string, fields: { title: string; target: number }) =>
  writeFailure(await supabase.from('goals').update(fields).eq('id', id));

export const deleteGoal = async (id: string) => writeFailure(await supabase.from('goals').delete().eq('id', id));

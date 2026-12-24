import { useCallback, useState } from 'react';

import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { fetchHabits, setHabitDone, type HabitWithRecords } from './habit-service';

/** Data kebiasaan dengan perubahan centang yang langsung terlihat, lalu dikembalikan bila gagal disimpan. */
export function useHabits(from: string, until: string) {
  const state = useAsync(useCallback(() => fetchHabits(from, until), [from, until]));
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [failure, setFailure] = useState<Failure | null>(null);

  const isDone = (habit: HabitWithRecords, date: string) => pending[`${habit.id} ${date}`] ?? habit.doneOn.has(date);

  const toggle = async (habit: HabitWithRecords, date: string) => {
    const key = `${habit.id} ${date}`;
    const done = !isDone(habit, date);
    setPending((current) => ({ ...current, [key]: done }));
    const result = await setHabitDone(habit.id, date, done);
    setFailure(result);
    if (result) setPending((current) => ({ ...current, [key]: !done }));
  };

  return { state, isDone, toggle, failure };
}

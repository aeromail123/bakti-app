import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { addDays, addMonths, dateRange, dayName, formatDateLong, formatMonth, startOfMonth, startOfWeek, todayIso } from '@/lib/date';

import { deleteHabit, type HabitWithRecords } from '../habit-service';
import { useHabits } from '../use-habits';

export function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const today = todayIso();
  const thisWeek = startOfWeek(today);
  const [month, setMonth] = useState(startOfMonth(today));
  // Rentang selalu mencakup pekan ini agar ringkasan tetap benar saat bulan lain dibuka.
  const from = month < thisWeek ? month : thisWeek;
  const monthEnd = addMonths(month, 1);
  const weekEnd = addDays(thisWeek, 7);
  const { state, isDone, toggle, failure } = useHabits(from, monthEnd > weekEnd ? monthEnd : weekEnd);

  const count = (habit: HabitWithRecords, start: string, until: string) => dateRange(start, until).filter((date) => isDone(habit, date)).length;

  return (
    <Screen title="Detail Kebiasaan" back="/activities" width="form">
      <AsyncView state={state}>
        {(habits) => {
          const habit = habits.find((item) => item.id === id);
          if (!habit) return <StateView icon="search" title="Kebiasaan tidak ditemukan" message="Mungkin sudah kamu hapus." />;
          const week = count(habit, thisWeek, weekEnd);
          return (
            <>
              <Card style={styles.card}>
                <Text variant="subheading">{habit.name}</Text>
                <Text variant="helper">
                  Pekan ini {week} dari {habit.target_per_week} hari
                </Text>
                <ProgressBar value={week} max={habit.target_per_week} label="Target pekan ini" />
                <Text variant="helper">
                  {formatMonth(month)}: {count(habit, month, monthEnd)} hari
                </Text>
              </Card>
              {failure && <Notice tone="error">{failure.message}</Notice>}
              <Card style={styles.card}>
                <MonthHeader month={month} canGoNext={month < startOfMonth(today)} onChange={setMonth} />
                <View style={styles.calendar}>
                  {dateRange(startOfWeek(month), month).map((date) => (
                    <View key={date} style={styles.cell} />
                  ))}
                  {dateRange(month, monthEnd).map((date) => {
                    const done = isDone(habit, date);
                    const future = date > today;
                    return (
                      <View key={date} style={styles.cell}>
                        <Pressable
                          role="checkbox"
                          aria-label={`${dayName(date)}, ${formatDateLong(date)}`}
                          aria-checked={done}
                          aria-disabled={future}
                          disabled={future}
                          onPress={() => void toggle(habit, date)}
                          style={[styles.date, done && styles.done, future && styles.future]}>
                          <Text variant="helper" style={done ? styles.doneText : styles.dateText}>
                            {Number(date.slice(8))}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </Card>
              <Button title="Ubah" variant="secondary" onPress={() => router.navigate(`/activities/habit/${habit.id}/edit`)} />
              <ConfirmButton
                danger
                title="Hapus kebiasaan"
                question="Hapus kebiasaan ini?"
                message="Seluruh catatannya ikut terhapus dan tidak bisa dikembalikan."
                confirmLabel="Ya, hapus"
                onConfirm={async () => {
                  const result = await deleteHabit(habit.id);
                  if (!result) router.replace('/activities');
                  return result;
                }}
              />
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

function MonthHeader({ month, canGoNext, onChange }: { month: string; canGoNext: boolean; onChange: (month: string) => void }) {
  const arrow = (icon: 'chevron-left' | 'chevron-right', label: string, months: number, disabled: boolean) => (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => onChange(addMonths(month, months))}
      style={[styles.arrow, disabled && styles.future]}>
      <Feather name={icon} size={22} color={colors.primaryDark} />
    </Pressable>
  );
  return (
    <View style={styles.monthHeader}>
      {arrow('chevron-left', 'Bulan sebelumnya', -1, false)}
      <Text variant="subheading">{formatMonth(month)}</Text>
      {arrow('chevron-right', 'Bulan berikutnya', 1, !canGoNext)}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  calendar: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, padding: 2 },
  date: { height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.input },
  dateText: { color: colors.text },
  done: { backgroundColor: colors.primary },
  doneText: { color: colors.white },
  future: { opacity: 0.35 },
});

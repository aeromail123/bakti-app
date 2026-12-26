import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { colors, radius, spacing } from '@/constants/theme';
import type { HabitCategory } from '@/types/database';
import { addDays, dateRange, dayName, formatDateLong, startOfWeek, todayIso } from '@/lib/date';

import { HABIT_CATEGORIES } from '../habit-categories';
import type { HabitWithRecords } from '../habit-service';
import { useHabits } from '../use-habits';

export function ActivitiesScreen() {
  const router = useRouter();
  const today = todayIso();
  const weekStart = startOfWeek(today);
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState<HabitCategory | 'all'>('all');
  const { state, isDone, toggle, failure } = useHabits(weekStart, addDays(weekStart, 7));

  return (
    <Screen title="Kebiasaan" subtitle="Langkah kecil yang dijaga lebih berarti daripada sempurna." back="/growth" width="reading">
      <Card style={styles.card}>
        <WeekStrip start={weekStart} today={today} value={date} onChange={setDate} />
        {failure && <Notice tone="error">{failure.message}</Notice>}
        <AsyncView state={state}>
          {(habits) =>
            habits.length === 0 ? (
              <StateView icon="check-square" title="Belum ada kebiasaan" message="Mulai dari satu kebiasaan yang paling mudah kamu jaga." />
            ) : (
              <>
                <Text variant="helper">
                  {date === today ? 'Hari ini' : `${dayName(date)}, ${formatDateLong(date)}`}:{' '}
                  {habits.filter((habit) => isDone(habit, date)).length} dari {habits.length} selesai
                </Text>
                <ProgressBar value={habits.filter((habit) => isDone(habit, date)).length} max={habits.length} label="Kebiasaan selesai" />
                <CategoryFilter habits={habits} value={filter} onChange={setFilter} />
                <View>
                  {visible(habits, filter).map((habit) => (
                    <View key={habit.id} style={styles.habit}>
                      <View style={styles.name}>
                        <Checkbox label={habit.name} checked={isDone(habit, date)} onChange={() => void toggle(habit, date)}>
                          {habit.name}
                        </Checkbox>
                      </View>
                      <TextLink href={`/activities/habit/${habit.id}`} aria-label={`Detail ${habit.name}`} style={styles.detail}>
                        Detail
                      </TextLink>
                    </View>
                  ))}
                </View>
              </>
            )
          }
        </AsyncView>
        <Button title="Tambah kebiasaan" onPress={() => router.navigate('/activities/habit/new')} />
      </Card>
    </Screen>
  );
}

/** Kategori yang kebiasaannya sudah dihapus tidak menyembunyikan daftar. */
const visible = (habits: HabitWithRecords[], filter: HabitCategory | 'all') => {
  const matches = habits.filter((habit) => habit.category === filter);
  return matches.length ? matches : habits;
};

type FilterProps = { habits: HabitWithRecords[]; value: HabitCategory | 'all'; onChange: (value: HabitCategory | 'all') => void };

/** Hanya muncul bila kebiasaannya memang lebih dari satu kategori. */
function CategoryFilter({ habits, value, onChange }: FilterProps) {
  const used = HABIT_CATEGORIES.filter((category) => habits.some((habit) => habit.category === category.value));
  if (used.length < 2) return null;
  const options = [{ value: 'all' as const, label: 'Semua' }, ...used];
  return <ChipTabs label="Saring kategori" options={options} value={used.some((item) => item.value === value) ? value : 'all'} onChange={onChange} />;
}

type WeekStripProps = { start: string; today: string; value: string; onChange: (date: string) => void };

function WeekStrip({ start, today, value, onChange }: WeekStripProps) {
  return (
    <View style={styles.week}>
      {dateRange(start, addDays(start, 7)).map((date) => {
        const selected = date === value;
        const future = date > today;
        return (
          <Pressable
            key={date}
            role="button"
            aria-label={`${dayName(date)}, ${formatDateLong(date)}`}
            aria-disabled={future}
            {...{ 'aria-pressed': selected }}
            disabled={future}
            onPress={() => onChange(date)}
            style={[styles.day, selected && styles.selected, future && styles.future]}>
            <Text variant="caption" style={selected && styles.selectedText}>
              {dayName(date).slice(0, 3)}
            </Text>
            <Text variant="label" style={selected && styles.selectedText}>
              {Number(date.slice(8))}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  habit: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1, minWidth: 0 },
  detail: { paddingVertical: spacing.md, fontSize: 14 },
  week: { flexDirection: 'row', gap: 2 },
  day: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.input },
  selected: { backgroundColor: colors.primaryDark },
  selectedText: { color: colors.white },
  future: { opacity: 0.4 },
});

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { colors, radius, spacing } from '@/constants/theme';
import { addDays, dateRange, dayName, formatDateLong, startOfWeek, todayIso } from '@/lib/date';

import { useHabits } from '../use-habits';

export function ActivitiesScreen() {
  const router = useRouter();
  const today = todayIso();
  const weekStart = startOfWeek(today);
  const [date, setDate] = useState(today);
  const { state, isDone, toggle, failure } = useHabits(weekStart, addDays(weekStart, 7));

  return (
    <Screen title="Aktivitas" subtitle="Langkah kecil yang dijaga lebih berarti daripada sempurna." width="reading">
      <Card>
        <ListRow link icon="flag" title="Misi kebaikan" description="Tantangan harian dan mingguan" onPress={() => router.navigate('/activities/missions')} />
        <ListRow
          link
          icon="edit-3"
          title="Jurnal refleksi"
          description="Tidak bisa dibuka pengguna lain"
          onPress={() => router.navigate('/activities/journal')}
        />
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Kebiasaan</Text>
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
                <View>
                  {habits.map((habit) => (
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

import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { addDays, formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { fetchWeeklyStats } from '../achievement-service';

const TABS = [
  { value: 'habits', label: 'Kebiasaan' },
  { value: 'missions', label: 'Misi' },
  { value: 'lessons', label: 'Materi' },
  { value: 'reflections', label: 'Refleksi' },
] as const;

const shortDate = (iso: string) => {
  const [day, month = ''] = formatDateLong(iso).split(' ');
  return `${day} ${month.slice(0, 3)}`;
};

export function StatisticsScreen() {
  const today = todayIso();
  const [metric, setMetric] = useState<(typeof TABS)[number]['value']>('habits');
  const state = useAsync(useCallback(() => fetchWeeklyStats(today), [today]));
  return (
    <Screen title="Statistik" subtitle="Delapan pekan terakhir. Naik turun itu wajar." back="/growth" width="reading">
      <ChipTabs label="Jenis statistik" options={TABS} value={metric} onChange={setMetric} />
      <Card style={styles.card}>
        <AsyncView state={state}>
          {(weeks) => {
            const max = Math.max(1, ...weeks.map((week) => week[metric]));
            return (
              <>
                <Text variant="subheading">{weeks.reduce((total, week) => total + week[metric], 0)} tercatat</Text>
                {weeks.map((week) => (
                  <View key={week.week_start} style={styles.week}>
                    <Text variant="helper" style={styles.date}>
                      {shortDate(week.week_start)} – {shortDate(addDays(week.week_start, 6))}
                    </Text>
                    <View style={styles.bar}>
                      <ProgressBar value={week[metric]} max={max} label={`Pekan ${formatDateLong(week.week_start)}`} />
                    </View>
                    <Text variant="label" style={styles.value}>
                      {week[metric]}
                    </Text>
                  </View>
                ))}
              </>
            );
          }}
        </AsyncView>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg, padding: spacing.xl },
  week: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  date: { width: 112 },
  bar: { flex: 1 },
  value: { minWidth: 28, textAlign: 'right' },
});

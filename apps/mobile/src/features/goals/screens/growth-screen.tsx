import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { spacing } from '@/constants/theme';
import { todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { GoalPeriod } from '@/types/database';

import { fetchGoals, PERIODS, setGoalAmount, type GoalWithProgress } from '../goal-service';

export function GrowthScreen() {
  const router = useRouter();
  const today = todayIso();
  const [period, setPeriod] = useState<GoalPeriod>('daily');
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const state = useAsync(useCallback(() => fetchGoals(today), [today]));

  const change = async (goal: GoalWithProgress, amount: number) => {
    const before = amounts[goal.id] ?? goal.amount;
    setAmounts((current) => ({ ...current, [goal.id]: amount }));
    const result = await setGoalAmount(goal, amount, today);
    setFailure(result);
    if (result) setAmounts((current) => ({ ...current, [goal.id]: before }));
  };

  return (
    <Screen title="Pengembangan Diri" subtitle="Kamu yang menentukan targetnya. Belum tercapai pun tidak apa-apa." width="reading">
      <Card style={styles.card}>
        <Text variant="subheading">Target pribadi</Text>
        <ChipTabs label="Periode target" options={PERIODS} value={period} onChange={setPeriod} />
        {failure && <Notice tone="error">{failure.message}</Notice>}
        <AsyncView state={state}>
          {(all) => {
            const goals = all.filter((goal) => goal.period === period);
            if (!goals.length) {
              return <StateView icon="target" title="Belum ada target" message="Buat target yang realistis untuk periode ini." />;
            }
            return goals.map((goal) => {
              const amount = amounts[goal.id] ?? goal.amount;
              return (
                <View key={goal.id} style={styles.goal}>
                  <View style={styles.row}>
                    <Text variant="label" style={styles.title}>
                      {goal.title}
                    </Text>
                    <TextLink href={`/growth/goal/${goal.id}`} aria-label={`Ubah ${goal.title}`} style={styles.edit}>
                      Ubah
                    </TextLink>
                  </View>
                  <ProgressBar value={amount} max={goal.target} label={goal.title} />
                  <Stepper
                    label={goal.title}
                    value={amount}
                    min={0}
                    max={999}
                    onChange={(next) => void change(goal, next)}
                    format={(n) => `${n} dari ${goal.target}`}
                  />
                </View>
              );
            });
          }}
        </AsyncView>
        <Button title="Tambah target" onPress={() => router.navigate('/growth/goal/new')} />
      </Card>
      <Card>
        <ListRow link icon="award" title="Pencapaian" onPress={() => router.navigate('/growth/achievements')} />
        <ListRow link icon="activity" title="Statistik" onPress={() => router.navigate('/growth/statistics')} />
        <ListRow link icon="map" title="Perjalanan diri" description="Momen yang ingin kamu ingat" onPress={() => router.navigate('/growth/journey')} />
      </Card>
      <Card>
        <ListRow
          link
          icon="calendar"
          title="Evaluasi pekan ini"
          description="Tinjau perjalananmu selama sepekan"
          onPress={() => router.navigate('/activities/journal/write?kind=weekly')}
        />
        <ListRow
          link
          icon="bar-chart-2"
          title="Evaluasi bulan ini"
          description="Lihat perubahan dan rencanakan bulan depan"
          onPress={() => router.navigate('/activities/journal/write?kind=monthly')}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  goal: { gap: spacing.sm, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  edit: { paddingVertical: spacing.sm, fontSize: 14 },
});

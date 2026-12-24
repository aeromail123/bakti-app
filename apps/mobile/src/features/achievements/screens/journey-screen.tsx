import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { spacing } from '@/constants/theme';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { fetchAchievements, fetchMilestones } from '../achievement-service';

type Step = { key: string; title: string; date: string; milestoneId?: string };

/** Gabungan tonggak yang ditulis sendiri dan badge yang diraih, dari yang terbaru. */
async function fetchJourney(): Promise<Step[]> {
  const [milestones, { badges }] = await Promise.all([fetchMilestones(), fetchAchievements()]);
  return [
    ...milestones.map(({ id, title, reached_on }) => ({ key: id, title, date: reached_on, milestoneId: id })),
    ...badges.flatMap(({ id, name, awarded_at }) => (awarded_at ? [{ key: id, title: `Badge: ${name}`, date: todayIso(new Date(awarded_at)) }] : [])),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

export function JourneyScreen() {
  const router = useRouter();
  const state = useAsync(fetchJourney);
  return (
    <Screen title="Perjalanan Diri" subtitle="Simpan momen yang ingin kamu ingat. Hanya tampil di akunmu." back="/growth" width="reading">
      <Button title="Tambah momen" onPress={() => router.navigate('/growth/journey/new')} />
      <Card style={styles.list}>
        <AsyncView state={state}>
          {(steps) =>
            steps.length ? (
              steps.map(({ key, title, date, milestoneId }) => (
                <ListRow
                  key={key}
                  link
                  icon={milestoneId ? 'map-pin' : 'award'}
                  title={title}
                  description={formatDateLong(date)}
                  onPress={() => router.navigate(milestoneId ? `/growth/journey/${milestoneId}` : '/growth/achievements')}
                />
              ))
            ) : (
              <StateView icon="map" title="Perjalananmu dimulai di sini" message="Catat satu perubahan baik yang sudah kamu rasakan." />
            )
          }
        </AsyncView>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.xs } });

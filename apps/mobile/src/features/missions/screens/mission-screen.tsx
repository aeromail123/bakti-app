import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconBadge } from '@/components/ui/icon-badge';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { fetchMissions, missionIcon, missionSchedule, setMissionDone, type Mission } from '../mission-service';

export function MissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const today = todayIso();
  const state = useAsync(useCallback(() => fetchMissions(today), [today]));
  return (
    <Screen title="Misi" back="/activities/missions" width="form">
      <AsyncView state={state}>
        {(missions) => {
          const mission = missions.find((item) => item.id === id);
          return mission ? (
            <MissionDetail mission={mission} today={today} reload={state.reload} />
          ) : (
            <StateView icon="flag" title="Misi sudah tidak tersedia" message="Masa berlakunya mungkin sudah berakhir." />
          );
        }}
      </AsyncView>
    </Screen>
  );
}

function MissionDetail({ mission, today, reload }: { mission: Mission; today: string; reload: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const toggle = async () => {
    setSaving(true);
    const result = await setMissionDone(mission, today, !mission.done);
    if (!result) await reload();
    setFailure(result);
    setSaving(false);
  };
  const schedule = missionSchedule(mission);
  return (
    <Card style={styles.card}>
      <IconBadge name={missionIcon(mission.category)} size={64} />
      <Text variant="title">{mission.title}</Text>
      <Text variant="helper">{mission.period === 'daily' ? 'Misi harian' : 'Misi mingguan'}</Text>
      {mission.description !== '' && <Text>{mission.description}</Text>}
      {schedule !== '' && <Text variant="helper">{schedule}</Text>}
      {mission.done && <Notice tone="success">Alhamdulillah, misi ini sudah kamu selesaikan.</Notice>}
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Button
        title={mission.done ? 'Batalkan tanda selesai' : 'Tandai selesai'}
        variant={mission.done ? 'secondary' : 'primary'}
        loading={saving}
        onPress={() => void toggle()}
      />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });

import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconBadge } from '@/components/ui/icon-badge';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { fetchJourneys, setStepDone, type Journey } from './kindness-service';

export function KindnessJourneyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Dibungkus agar "tidak ditemukan" berbeda dari "belum dimuat".
  const state = useAsync(useCallback(async () => ({ journey: (await fetchJourneys()).find((item) => item.id === id) ?? null }), [id]));
  return (
    <Screen title={state.data?.journey?.title ?? 'Journey of Kindness'} subtitle={state.data?.journey?.description} back="/growth/kindness" width="reading">
      <AsyncView state={state}>
        {({ journey }) =>
          journey ? (
            <Steps steps={journey.steps} reload={state.reload} />
          ) : (
            <StateView icon="search" title="Rangkaian tidak ditemukan" message="Mungkin sudah tidak tersedia." />
          )
        }
      </AsyncView>
    </Screen>
  );
}

function Steps({ steps, reload }: { steps: Journey['steps']; reload: () => Promise<void> }) {
  const { userId } = useAccount();
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  // Langkah dibuka berurutan; yang bisa dibatalkan hanya langkah terakhir yang selesai.
  const current = steps.findIndex((step) => !step.done);
  const last = current < 0 ? steps.length - 1 : current - 1;

  const save = async (stepId: string, done: boolean) => {
    setSaving(true);
    const result = await setStepDone(userId, stepId, done);
    setFailure(result);
    if (!result) await reload();
    setSaving(false);
  };

  return (
    <>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {current < 0 && <Notice tone="success">Kamu sudah menjalani semua langkahnya. Semoga menjadi kebiasaan yang kamu cintai.</Notice>}
      {steps.map((step, index) => {
        const open = step.done || index === current;
        return (
          <Card key={step.id} style={styles.card}>
            <View style={styles.row}>
              <IconBadge name={step.done ? 'check' : open ? 'gift' : 'lock'} />
              <View style={styles.text}>
                <Text variant="helper">Langkah {step.position}</Text>
                <Text variant="label">{step.title}</Text>
                <Text variant={open ? 'body' : 'helper'}>{open ? step.description : 'Terbuka setelah langkah sebelumnya.'}</Text>
              </View>
            </View>
            {index === current && <Button title="Sudah kulakukan" loading={saving} onPress={() => void save(step.id, true)} />}
            {index === last && <Button title="Batalkan tanda selesai" variant="secondary" disabled={saving} onPress={() => void save(step.id, false)} />}
          </Card>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, minWidth: 0, gap: spacing.xs },
});

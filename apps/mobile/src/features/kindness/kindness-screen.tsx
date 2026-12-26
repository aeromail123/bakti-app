import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { fetchJourneys } from './kindness-service';

export function KindnessScreen() {
  const router = useRouter();
  const state = useAsync(fetchJourneys);
  return (
    <Screen title="Journey of Kindness" subtitle="Rangkaian kebaikan kecil. Tidak ada batas waktu, dan hanya kamu yang melihat kemajuanmu." back="/growth" width="reading">
      <AsyncView state={state}>
        {(journeys) =>
          journeys.length ? (
            journeys.map(({ id, title, description, steps }) => {
              const done = steps.filter((step) => step.done).length;
              return (
                <Card key={id} style={styles.card}>
                  <Text variant="subheading">{title}</Text>
                  <Text>{description}</Text>
                  <Text variant="helper">
                    {done} dari {steps.length} langkah
                  </Text>
                  <ProgressBar value={done} max={steps.length} label={`Kemajuan ${title}`} />
                  <Button
                    title={done === 0 ? 'Mulai' : done === steps.length ? 'Lihat kembali' : 'Lanjutkan'}
                    aria-label={`Buka ${title}`}
                    variant={done === steps.length ? 'secondary' : 'primary'}
                    onPress={() => router.navigate(`/growth/kindness/${id}`)}
                  />
                </Card>
              );
            })
          ) : (
            <Card>
              <StateView icon="gift" title="Belum ada rangkaian" message="Rangkaian baru akan muncul di sini." />
            </Card>
          )
        }
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });

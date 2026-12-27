import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { contentIcon, describe } from '../learning-service';
import { fetchPaths, type PathWithSteps } from '../path-service';

const fetchPublished = () => fetchPaths(true);
const countDone = ({ steps }: PathWithSteps) => steps.filter((step) => step.completed).length;

function Progress({ path }: { path: PathWithSteps }) {
  const done = countDone(path);
  return (
    <>
      <Text variant="helper">
        {done} dari {path.steps.length} materi selesai
      </Text>
      <ProgressBar value={done} max={path.steps.length} label={`Kemajuan ${path.title}`} />
    </>
  );
}

export function PathsScreen() {
  const router = useRouter();
  const state = useAsync(fetchPublished);
  return (
    <Screen title="Jalur Belajar" subtitle="Materi yang disusun berurutan, dari dasar." back="/learn" width="reading">
      <AsyncView state={state}>
        {(paths) =>
          paths.length ? (
            paths.map((path) => (
              <Card key={path.id} style={styles.card}>
                <Text variant="subheading">{path.title}</Text>
                <Text>{path.description}</Text>
                <Progress path={path} />
                <Button title="Buka jalur" aria-label={`Buka ${path.title}`} variant="secondary" onPress={() => router.navigate(`/learn/path/${path.id}`)} />
              </Card>
            ))
          ) : (
            <Card>
              <StateView icon="map" title="Jalur belajar sedang disiapkan" message="Jalur akan muncul setelah materinya selesai ditinjau dan terbit." />
            </Card>
          )
        }
      </AsyncView>
    </Screen>
  );
}

export function PathScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(fetchPublished);
  const path = state.data?.find((item) => item.id === id);
  return (
    <Screen title={path?.title ?? 'Jalur Belajar'} subtitle={path?.description} back="/learn/path" width="reading">
      <AsyncView state={state}>
        {() =>
          path ? (
            <Card style={styles.card}>
              <Progress path={path} />
              {path.steps.map((step, index) => (
                <ListRow
                  key={step.id}
                  link
                  icon={step.completed ? 'check-circle' : contentIcon(step.content_type)}
                  title={`${index + 1}. ${step.title}`}
                  description={step.completed ? 'Selesai dipelajari' : describe(step)}
                  onPress={() => router.navigate(`/learn/${step.id}`)}
                />
              ))}
            </Card>
          ) : (
            <StateView icon="search" title="Jalur tidak ditemukan" message="Mungkin sedang diperbarui." />
          )
        }
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });

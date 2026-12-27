import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AgeGroupField } from '@/components/ui/age-group-field';
import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import { contentIcon, describe, fetchContents, type ContentCard } from '@/features/learning/learning-service';
import { fetchPaths, publishPath, savePath, type PathWithSteps } from '@/features/learning/path-service';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { LearningPathFields } from '@/types/database';

const fetchAll = () => fetchPaths(false);

export function ManagePathsScreen() {
  const router = useRouter();
  const canWrite = useAccount().summary.permissions.includes('content.write');
  const state = useAsync(fetchAll);
  return (
    <Screen title="Jalur Belajar" subtitle="Susun materi yang sudah terbit menjadi urutan belajar." back="/admin" width="reading">
      {canWrite && <Button title="Buat jalur" onPress={() => router.navigate('/admin/path/new')} />}
      <Card>
        <AsyncView state={state}>
          {(paths) =>
            paths.length ? (
              paths.map((path) => (
                <ListRow
                  key={path.id}
                  link
                  icon="map"
                  title={path.title}
                  description={`${path.published ? 'Terbit' : 'Draf'} · ${path.steps.length} materi`}
                  onPress={() => router.navigate(`/admin/path/${path.id}`)}
                />
              ))
            ) : (
              <StateView icon="map" title="Belum ada jalur" message="Terbitkan minimal dua materi, lalu susun di sini." />
            )
          }
        </AsyncView>
      </Card>
    </Screen>
  );
}

export function EditPathScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const state = useAsync(
    useCallback(async () => {
      const [paths, contents] = await Promise.all([fetchAll(), fetchContents({ limit: 200 })]);
      return { path: paths.find((path) => path.id === id) ?? null, contents };
    }, [id]),
  );
  return (
    <Screen title={id ? 'Ubah Jalur' : 'Jalur Baru'} back="/admin/path" width="reading">
      <AsyncView state={state}>
        {({ path, contents }) =>
          id && !path ? (
            <StateView icon="search" title="Jalur tidak ditemukan" message="Kembali ke daftar jalur." />
          ) : (
            <PathEditor key={`${path?.id} ${path?.published}`} path={path} contents={contents} reload={state.reload} />
          )
        }
      </AsyncView>
    </Screen>
  );
}

type EditorProps = { path: PathWithSteps | null; contents: ContentCard[]; reload: () => Promise<void> };
type Values = LearningPathFields & { steps: string };

function PathEditor({ path, contents, reload }: EditorProps) {
  const router = useRouter();
  const { permissions } = useAccount().summary;
  const [steps, setSteps] = useState<ContentCard[]>(path?.steps ?? []);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm<Values>(
    { title: path?.title ?? '', description: path?.description ?? '', age_groups: path?.age_groups ?? ['teen', 'adult'], steps: '' },
    (v) => {
      const errors: Errors<Values> = {};
      if (v.title.trim().length < 3) errors.title = 'Judul minimal 3 huruf.';
      if (v.description.trim().length < 3) errors.description = 'Tulis penjelasan singkat.';
      if (!v.age_groups.length) errors.age_groups = 'Pilih minimal satu kelompok usia.';
      return errors;
    },
    async ({ title, description, age_groups }) => {
      const result = await savePath(
        path?.id ?? null,
        { title, description, age_groups },
        steps.map((step) => step.id),
      );
      if ('message' in result) return result;
      setSaved(true);
      if (!path) router.replace(`/admin/path/${result.id}`);
      return null;
    },
  );
  const publish = async (published: boolean) => {
    if (!path) return;
    const result = await publishPath(path.id, published);
    setFailure(result);
    if (!result) await reload();
  };
  const change = (next: ContentCard[]) => {
    setSteps(next);
    setSaved(false);
  };
  const moveUp = (index: number) => change(steps.flatMap((step, i) => (i === index - 1 ? [steps[index] ?? step, step] : i === index ? [] : [step])));

  if (path?.published) {
    return (
      <Card style={styles.card}>
        <Text variant="subheading">{path.title}</Text>
        <Text>{path.description}</Text>
        {path.steps.map((step, index) => (
          <Text key={step.id}>
            {index + 1}. {step.title}
          </Text>
        ))}
        {failure && <Notice tone="error">{failure.message}</Notice>}
        <Notice tone="success">Jalur ini sedang terbit. Tarik dulu untuk mengubahnya.</Notice>
        {permissions.includes('content.publish') && <Button title="Tarik dari penerbitan" variant="secondary" onPress={() => void publish(false)} />}
      </Card>
    );
  }
  const available = contents.filter((content) => !steps.some((step) => step.id === content.id));
  return (
    <>
      <Card style={styles.card}>
        {form.failure && <Notice tone="error">{form.failure.message}</Notice>}
        <TextField label="Judul jalur" icon="map" value={form.values.title} onChangeText={(text) => form.set('title', text)} error={form.errors.title} maxLength={100} />
        <TextArea label="Penjelasan" value={form.values.description} onChangeText={(text) => form.set('description', text)} error={form.errors.description} maxLength={300} />
        <AgeGroupField value={form.values.age_groups} onChange={(value) => form.set('age_groups', value)} error={form.errors.age_groups} />
        <Text variant="subheading">Urutan materi</Text>
        {steps.length === 0 && <Text variant="helper">Belum ada. Pilih dari daftar materi di bawah.</Text>}
        {steps.map((step, index) => (
          <View key={step.id} style={styles.step}>
            <Text variant="label">
              {index + 1}. {step.title}
            </Text>
            <View style={styles.actions}>
              {index > 0 && <Button title="Naikkan" aria-label={`Naikkan ${step.title}`} variant="secondary" onPress={() => moveUp(index)} />}
              <Button title="Keluarkan" aria-label={`Keluarkan ${step.title}`} variant="secondary" onPress={() => change(steps.filter((other) => other.id !== step.id))} />
            </View>
          </View>
        ))}
        {saved && <Notice tone="success">Jalur tersimpan sebagai draf.</Notice>}
        <Button title="Simpan draf" loading={form.submitting} onPress={form.handleSubmit} />
        {failure && <Notice tone="error">{failure.message}</Notice>}
        {path && permissions.includes('content.publish') && <Button title="Terbitkan yang tersimpan" variant="secondary" onPress={() => void publish(true)} />}
      </Card>
      <Card>
        <Text variant="subheading">Materi terbit</Text>
        {available.length === 0 && <Text variant="helper">Tidak ada materi terbit lain.</Text>}
        {available.map((content) => (
          <ListRow key={content.id} icon={contentIcon(content.content_type)} title={`Tambah ${content.title}`} description={describe(content)} onPress={() => change([...steps, content])} />
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  step: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

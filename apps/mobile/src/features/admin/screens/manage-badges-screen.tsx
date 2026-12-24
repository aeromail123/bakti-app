import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { fetchBadge, fetchBadges, fetchLevels, METRICS, saveBadge, saveLevel } from '@/features/achievements/achievement-service';
import { useForm } from '@/features/auth/hooks/use-form';
import { labelOf } from '@/features/learning/learning-service';
import { useAsync } from '@/lib/use-async';
import type { AchievementLevel, BadgeFields } from '@/types/database';

const EMPTY: BadgeFields = { name: '', description: '', metric: 'missions', threshold: 10, is_active: true };
const digits = (text: string) => text.replace(/\D/g, '').slice(0, 5);
const inRange = (text: string, min: number) => Number(text) >= min && Number(text) <= 10000 && text !== '';

export function ManageBadgesScreen() {
  const router = useRouter();
  const badges = useAsync(fetchBadges);
  const levels = useAsync(fetchLevels);
  return (
    <Screen title="Badge dan Level" subtitle="Hanya menghitung kegiatan sendiri. Tidak ada peringkat antar pengguna." back="/admin" width="reading">
      <Button title="Tambah badge" onPress={() => router.navigate('/admin/badges/new')} />
      <Card>
        <AsyncView state={badges}>
          {(items) =>
            items.map((badge) => (
              <ListRow
                key={badge.id}
                link
                icon="award"
                title={badge.name}
                description={`${labelOf(METRICS, badge.metric)}: ${badge.threshold}${badge.is_active ? '' : ' · tidak aktif'}`}
                onPress={() => router.navigate(`/admin/badges/${badge.id}`)}
              />
            ))
          }
        </AsyncView>
      </Card>
      <Text variant="subheading">Level</Text>
      <AsyncView state={levels}>{(items) => items.map((level) => <LevelForm key={level.level} level={level} />)}</AsyncView>
    </Screen>
  );
}

function LevelForm({ level }: { level: AchievementLevel }) {
  const [saved, setSaved] = useState(false);
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { name: level.name, min_steps: String(level.min_steps) },
    (v) => ({
      ...(v.name.trim().length < 3 ? { name: 'Nama minimal 3 huruf.' } : {}),
      ...(inRange(v.min_steps, 0) ? {} : { min_steps: 'Isi angka 0 sampai 10000.' }),
    }),
    async (v) => {
      const result = await saveLevel(level.level, { name: v.name.trim(), min_steps: Number(v.min_steps) });
      setSaved(!result);
      return result;
    },
  );
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {saved && <Notice tone="success">Tersimpan.</Notice>}
      <TextField label={`Nama level ${level.level}`} icon="trending-up" value={values.name} onChangeText={(text) => set('name', text)} error={errors.name} maxLength={40} />
      <TextField
        label={`Langkah minimal level ${level.level}`}
        icon="hash"
        keyboardType="number-pad"
        value={values.min_steps}
        onChangeText={(text) => set('min_steps', digits(text))}
        error={errors.min_steps}
      />
      <Button title={`Simpan level ${level.level}`} variant="secondary" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

export function NewBadgeScreen() {
  return (
    <Screen title="Badge Baru" back="/admin/badges" width="form">
      <BadgeForm id={null} initial={EMPTY} />
    </Screen>
  );
}

export function EditBadgeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(useCallback(() => fetchBadge(id), [id]));
  return (
    <Screen title="Ubah Badge" back="/admin/badges" width="form">
      <AsyncView state={state}>{(badge) => <BadgeForm id={id} initial={badge} />}</AsyncView>
    </Screen>
  );
}

type Values = Omit<BadgeFields, 'threshold'> & { threshold: string };

function BadgeForm({ id, initial }: { id: string | null; initial: BadgeFields }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(
    { name: initial.name, description: initial.description, metric: initial.metric, threshold: String(initial.threshold), is_active: initial.is_active },
    (v) => ({
      ...(v.name.trim().length < 3 ? { name: 'Nama minimal 3 huruf.' } : {}),
      ...(v.description.trim().length < 3 ? { description: 'Jelaskan cara meraihnya.' } : {}),
      ...(inRange(v.threshold, 1) ? {} : { threshold: 'Isi angka 1 sampai 10000.' }),
    }),
    async (v) => {
      const result = await saveBadge(id, { ...v, name: v.name.trim(), description: v.description.trim(), threshold: Number(v.threshold) });
      if (!result) router.replace('/admin/badges');
      return result;
    },
  );
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Nama badge" icon="award" value={values.name} onChangeText={(text) => set('name', text)} error={errors.name} maxLength={60} />
      <TextField label="Cara meraih" icon="info" value={values.description} onChangeText={(text) => set('description', text)} error={errors.description} maxLength={200} />
      <View style={styles.group}>
        <Text variant="label">Yang dihitung</Text>
        <ChipTabs label="Yang dihitung" options={METRICS} value={values.metric} onChange={(value) => set('metric', value)} />
      </View>
      <TextField
        label="Jumlah yang dibutuhkan"
        icon="hash"
        keyboardType="number-pad"
        value={values.threshold}
        onChangeText={(text) => set('threshold', digits(text))}
        error={errors.threshold}
      />
      <Checkbox label="Badge aktif" checked={values.is_active} onChange={(checked) => set('is_active', checked)}>
        Badge aktif
      </Checkbox>
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl }, group: { gap: spacing.sm } });

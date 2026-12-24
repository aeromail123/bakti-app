import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AgeGroupField } from '@/components/ui/age-group-field';
import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { DateField } from '@/components/ui/date-field';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import {
  fetchManagedMission,
  fetchManagedMissions,
  MISSION_CATEGORIES,
  MISSION_PERIODS,
  missionIcon,
  missionSchedule,
  saveMission,
} from '@/features/missions/mission-service';
import { displayDate, parseDateInput } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { ActivityFields, ActivityStatus } from '@/types/database';

const STATUSES = [
  { value: 'published', label: 'Terbit' },
  { value: 'draft', label: 'Draf' },
  { value: 'archived', label: 'Arsip' },
] as const satisfies readonly { value: ActivityStatus; label: string }[];

const EMPTY: ActivityFields = {
  title: '',
  description: '',
  category: 'family',
  period: 'daily',
  age_groups: ['teen', 'adult'],
  status: 'draft',
  starts_on: null,
  ends_on: null,
};

export function ManageMissionsScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<ActivityStatus>('published');
  return (
    <Screen title="Misi dan Tantangan" subtitle="Isi tanggal untuk membuat tantangan berjadwal." back="/admin" width="reading">
      <ChipTabs label="Status misi" options={STATUSES} value={status} onChange={setStatus} />
      <Button title="Tambah misi" onPress={() => router.navigate('/admin/missions/new')} />
      <Card>
        <MissionTable key={status} status={status} />
      </Card>
    </Screen>
  );
}

function MissionTable({ status }: { status: ActivityStatus }) {
  const router = useRouter();
  const state = useAsync(useCallback(() => fetchManagedMissions(status), [status]));
  return (
    <AsyncView state={state}>
      {(missions) =>
        missions.length ? (
          missions.map((mission) => (
            <ListRow
              key={mission.id}
              link
              icon={missionIcon(mission.category)}
              title={mission.title}
              description={[mission.period === 'daily' ? 'Harian' : 'Mingguan', missionSchedule(mission)].filter(Boolean).join(' · ')}
              onPress={() => router.navigate(`/admin/missions/${mission.id}`)}
            />
          ))
        ) : (
          <StateView icon="flag" title="Tidak ada misi" message="Belum ada misi dengan status ini." />
        )
      }
    </AsyncView>
  );
}

export function NewMissionScreen() {
  return (
    <Screen title="Misi Baru" back="/admin/missions" width="form">
      <MissionForm id={null} initial={EMPTY} />
    </Screen>
  );
}

export function EditMissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(useCallback(() => fetchManagedMission(id), [id]));
  return (
    <Screen title="Ubah Misi" back="/admin/missions" width="form">
      <AsyncView state={state}>{(mission) => <MissionForm id={id} initial={mission} />}</AsyncView>
    </Screen>
  );
}

type Values = Omit<ActivityFields, 'starts_on' | 'ends_on'> & { starts_on: string; ends_on: string };

function validate(values: Values): Errors<Values> {
  const errors: Errors<Values> = {};
  const [start, end] = [parseDateInput(values.starts_on), parseDateInput(values.ends_on)];
  if (values.title.trim().length < 3) errors.title = 'Judul minimal 3 huruf.';
  if (!values.age_groups.length) errors.age_groups = 'Pilih minimal satu kelompok usia.';
  if (values.starts_on && !start) errors.starts_on = 'Tanggal belum benar.';
  if (values.ends_on && !end) errors.ends_on = 'Tanggal belum benar.';
  if (start && end && end < start) errors.ends_on = 'Tanggal berakhir harus setelah tanggal mulai.';
  return errors;
}

function MissionForm({ id, initial }: { id: string | null; initial: ActivityFields }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(
    {
      title: initial.title,
      description: initial.description,
      category: initial.category,
      period: initial.period,
      age_groups: initial.age_groups,
      status: initial.status,
      starts_on: initial.starts_on ? displayDate(initial.starts_on) : '',
      ends_on: initial.ends_on ? displayDate(initial.ends_on) : '',
    },
    validate,
    async (v) => {
      const result = await saveMission(id, {
        ...v,
        title: v.title.trim(),
        description: v.description.trim(),
        starts_on: parseDateInput(v.starts_on),
        ends_on: parseDateInput(v.ends_on),
      });
      if (!result) router.replace('/admin/missions');
      return result;
    },
  );
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Judul" icon="flag" value={values.title} onChangeText={(text) => set('title', text)} error={errors.title} maxLength={100} />
      <TextArea
        label="Keterangan"
        value={values.description}
        onChangeText={(text) => set('description', text)}
        maxLength={1000}
        hint="Gunakan ajakan yang ramah, bukan yang menakuti atau mempermalukan."
      />
      <View style={styles.group}>
        <Text variant="label">Kategori</Text>
        <ChipTabs label="Kategori misi" options={MISSION_CATEGORIES} value={values.category} onChange={(value) => set('category', value)} />
      </View>
      <View style={styles.group}>
        <Text variant="label">Diulang</Text>
        <ChipTabs label="Periode misi" options={MISSION_PERIODS} value={values.period} onChange={(value) => set('period', value)} />
      </View>
      <DateField label="Tanggal mulai (opsional)" value={values.starts_on} onChangeText={(text) => set('starts_on', text)} error={errors.starts_on} />
      <DateField label="Tanggal berakhir (opsional)" value={values.ends_on} onChangeText={(text) => set('ends_on', text)} error={errors.ends_on} />
      <AgeGroupField value={values.age_groups} onChange={(value) => set('age_groups', value)} error={errors.age_groups} />
      <View style={styles.group}>
        <Text variant="label">Status</Text>
        <ChipTabs label="Status" options={STATUSES} value={values.status} onChange={(value) => set('status', value)} />
      </View>
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl }, group: { gap: spacing.sm } });

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import { unwrap } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { useAsync } from '@/lib/use-async';
import type { HabitFields } from '@/types/database';

import { saveHabit } from '../habit-service';

const KINDS = [
  { value: 'good', label: 'Kebaikan' },
  { value: 'worship', label: 'Ibadah' },
] as const;

export function NewHabitScreen() {
  return (
    <Screen title="Kebiasaan Baru" back="/activities" width="form">
      <HabitForm id={null} initial={{ name: '', kind: 'good', target_per_week: 7 }} />
    </Screen>
  );
}

export function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(
    useCallback(async () => unwrap(await supabase.from('habits').select('name, kind, target_per_week').eq('id', id).maybeSingle()), [id]),
  );
  return (
    <Screen title="Ubah Kebiasaan" back={`/activities/habit/${id}`} width="form">
      <AsyncView state={state}>{(habit) => <HabitForm id={id} initial={habit} />}</AsyncView>
    </Screen>
  );
}

function HabitForm({ id, initial }: { id: string | null; initial: HabitFields }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<HabitFields>(
    initial,
    ({ name }) => (name.trim().length < 2 ? { name: 'Tulis nama kebiasaan, minimal 2 huruf.' } : {}),
    async (v) => {
      const result = await saveHabit(id, { ...v, name: v.name.trim() });
      if (!result) router.replace(id ? `/activities/habit/${id}` : '/activities');
      return result;
    },
  );
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
        label="Nama kebiasaan"
        icon="check-square"
        value={values.name}
        onChangeText={(text) => set('name', text)}
        error={errors.name}
        hint="Contoh: Membantu ibu mencuci piring"
        maxLength={60}
        returnKeyType="done"
      />
      <View style={styles.group}>
        <Text variant="label">Jenis</Text>
        <ChipTabs label="Jenis kebiasaan" options={KINDS} value={values.kind} onChange={(kind) => set('kind', kind)} />
      </View>
      <View style={styles.group}>
        <Text variant="label">Target setiap pekan</Text>
        <Stepper label="target" value={values.target_per_week} min={1} max={7} onChange={(n) => set('target_per_week', n)} format={(n) => `${n} hari`} />
      </View>
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl }, group: { gap: spacing.sm } });

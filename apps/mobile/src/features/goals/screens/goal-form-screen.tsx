import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import { unwrap } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { useAsync } from '@/lib/use-async';
import type { GoalPeriod } from '@/types/database';

import { createGoal, deleteGoal, PERIODS, updateGoal } from '../goal-service';

type Values = { title: string; period: GoalPeriod; target: string };

export function NewGoalScreen() {
  return (
    <Screen title="Target Baru" back="/growth/goals" width="form">
      <GoalForm id={null} initial={{ title: '', period: 'weekly', target: '1' }} />
    </Screen>
  );
}

export function EditGoalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const state = useAsync(
    useCallback(async () => unwrap(await supabase.from('goals').select('title, period, target').eq('id', id).maybeSingle()), [id]),
  );
  return (
    <Screen title="Ubah Target" back="/growth/goals" width="form">
      <AsyncView state={state}>
        {(goal) => (
          <>
            <GoalForm id={id} initial={{ ...goal, target: String(goal.target) }} />
            <ConfirmButton
              danger
              title="Hapus target"
              question="Hapus target ini?"
              message="Catatan progresnya ikut terhapus dan tidak bisa dikembalikan."
              confirmLabel="Ya, hapus"
              onConfirm={async () => {
                const result = await deleteGoal(id);
                if (!result) router.replace('/growth/goals');
                return result;
              }}
            />
          </>
        )}
      </AsyncView>
    </Screen>
  );
}

function validate({ title, target }: Values): Errors<Values> {
  const amount = Number(target);
  return {
    ...(title.trim().length < 2 ? { title: 'Tulis targetmu, minimal 2 huruf.' } : {}),
    ...(Number.isInteger(amount) && amount >= 1 && amount <= 999 ? {} : { target: 'Isi angka 1 sampai 999.' }),
  };
}

function GoalForm({ id, initial }: { id: string | null; initial: Values }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<Values>(initial, validate, async (v) => {
    const fields = { title: v.title.trim(), target: Number(v.target) };
    const result = id ? await updateGoal(id, fields) : await createGoal({ ...fields, period: v.period });
    if (!result) router.replace('/growth/goals');
    return result;
  });
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField
        label="Target"
        icon="target"
        value={values.title}
        onChangeText={(text) => set('title', text)}
        error={errors.title}
        hint="Contoh: Membaca Al-Qur’an 1 juz"
        maxLength={80}
      />
      {!id && (
        <View style={styles.group}>
          <Text variant="label">Diulang setiap</Text>
          <ChipTabs label="Periode" options={PERIODS} value={values.period} onChange={(period) => set('period', period)} />
        </View>
      )}
      <TextField
        label="Jumlah yang ingin dicapai"
        icon="hash"
        value={values.target}
        onChangeText={(text) => set('target', text.replace(/\D/g, '').slice(0, 3))}
        error={errors.target}
        keyboardType="number-pad"
        returnKeyType="done"
      />
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl }, group: { gap: spacing.sm } });

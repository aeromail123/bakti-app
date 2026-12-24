import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import type { Errors } from '@/features/auth/validations/auth';
import { displayDate, parseDateInput, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { MilestoneFields } from '@/types/database';

import { deleteMilestone, fetchMilestone, saveMilestone } from '../achievement-service';

export function NewMilestoneScreen() {
  return (
    <Screen title="Momen Baru" back="/growth/journey" width="form">
      <MilestoneForm id={null} initial={{ title: '', note: '', reached_on: todayIso() }} />
    </Screen>
  );
}

export function EditMilestoneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const state = useAsync(useCallback(() => fetchMilestone(id), [id]));
  return (
    <Screen title="Momen" back="/growth/journey" width="form">
      <AsyncView state={state}>
        {(milestone) => (
          <>
            <MilestoneForm id={id} initial={milestone} />
            <ConfirmButton
              danger
              title="Hapus momen"
              question="Hapus momen ini?"
              message="Catatan yang dihapus tidak bisa dikembalikan."
              confirmLabel="Ya, hapus"
              onConfirm={async () => {
                const result = await deleteMilestone(id);
                if (!result) router.replace('/growth/journey');
                return result;
              }}
            />
          </>
        )}
      </AsyncView>
    </Screen>
  );
}

function validate({ title, reached_on }: MilestoneFields): Errors<MilestoneFields> {
  const date = parseDateInput(reached_on);
  return {
    ...(title.trim().length < 3 ? { title: 'Tulis momennya, minimal 3 huruf.' } : {}),
    ...(!date ? { reached_on: 'Tanggal belum benar.' } : date > todayIso() ? { reached_on: 'Tanggal belum terjadi.' } : {}),
  };
}

function MilestoneForm({ id, initial }: { id: string | null; initial: MilestoneFields }) {
  const router = useRouter();
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<MilestoneFields>(
    { ...initial, reached_on: displayDate(initial.reached_on) },
    validate,
    async (v) => {
      const result = await saveMilestone(id, { title: v.title.trim(), note: v.note.trim(), reached_on: parseDateInput(v.reached_on) ?? initial.reached_on });
      if (!result) router.replace('/growth/journey');
      return result;
    },
  );
  return (
    <Card style={styles.form}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextField label="Momen" icon="map-pin" value={values.title} onChangeText={(text) => set('title', text)} error={errors.title} maxLength={100} />
      <DateField label="Tanggal" value={values.reached_on} onChangeText={(text) => set('reached_on', text)} error={errors.reached_on} />
      <TextArea label="Cerita singkat (opsional)" value={values.note} onChangeText={(text) => set('note', text)} maxLength={1000} />
      <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl } });

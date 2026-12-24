import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { spacing } from '@/constants/theme';
import { useForm } from '@/features/auth/hooks/use-form';
import { todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { Reflection, ReflectionAnswers, ReflectionKind } from '@/types/database';

import { deleteEntry, EMPTY_ANSWERS, entryDate, findEntry, KINDS, QUESTIONS, saveEntry } from '../journal-service';
import { entryTitle } from './journal-screen';

/** Menulis untuk periode berjalan. Bila sudah ada tulisannya, tulisan itu yang dibuka. */
export function WriteJournalScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind = KINDS.find(({ value }) => value === params.kind)?.value ?? 'daily';
  const date = entryDate(kind, todayIso());
  const state = useAsync(useCallback(() => findEntry({ kind, entry_date: date }), [kind, date]));
  return (
    <Screen title="Tulis Jurnal" back="/activities/journal" width="reading">
      <AsyncView state={state}>{({ entry }) => <JournalForm key={`${kind} ${date}`} entry={entry} kind={kind} date={date} />}</AsyncView>
    </Screen>
  );
}

export function JournalEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(
    useCallback(async () => {
      const { entry } = await findEntry({ id });
      if (!entry) throw new Error('Tidak ditemukan');
      return entry;
    }, [id]),
  );
  return (
    <Screen title="Jurnal" back="/activities/journal" width="reading">
      <AsyncView state={state}>{(entry) => <JournalForm entry={entry} kind={entry.kind} date={entry.entry_date} />}</AsyncView>
    </Screen>
  );
}

function JournalForm({ entry, kind, date }: { entry: Reflection | null; kind: ReflectionKind; date: string }) {
  const router = useRouter();
  const questions = QUESTIONS[kind];
  const first = questions[0]?.key ?? 'grateful';
  const initial = entry
    ? { good_deed: entry.good_deed, improve: entry.improve, grateful: entry.grateful, plan: entry.plan }
    : EMPTY_ANSWERS;
  const { values, errors, failure, submitting, set, handleSubmit } = useForm<ReflectionAnswers>(
    initial,
    (v) => (questions.some(({ key }) => v[key].trim()) ? {} : { [first]: 'Isi minimal satu jawaban.' }),
    async (v) => {
      const result = await saveEntry(entry?.id ?? null, kind, date, v);
      if (!result) router.replace('/activities/journal');
      return result;
    },
  );
  return (
    <>
      <Card style={styles.form}>
        <Text variant="subheading">{entryTitle({ kind, entry_date: date })}</Text>
        {failure && <Notice tone="error">{failure.message}</Notice>}
        {questions.map(({ key, label }) => (
          <TextArea key={key} label={label} value={values[key]} onChangeText={(text) => set(key, text)} error={errors[key]} maxLength={3000} rows={3} />
        ))}
        <Button title="Simpan" loading={submitting} onPress={handleSubmit} />
      </Card>
      {entry && (
        <ConfirmButton
          danger
          title="Hapus tulisan"
          question="Hapus tulisan ini?"
          message="Tulisan yang dihapus tidak bisa dikembalikan."
          confirmLabel="Ya, hapus"
          onConfirm={async () => {
            const result = await deleteEntry(entry.id);
            if (!result) router.replace('/activities/journal');
            return result;
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg, padding: spacing.xl } });

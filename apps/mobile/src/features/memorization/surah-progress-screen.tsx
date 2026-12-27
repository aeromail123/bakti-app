import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { DateField } from '@/components/ui/date-field';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { useForm } from '@/features/auth/hooks/use-form';
import { readerHref } from '@/features/quran/quran-screen';
import { refLabel, surahOf, type Surah } from '@/features/quran/surahs';
import { displayDate, parseDateInput, todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { deleteGoal, fetchGoal, fetchMemorized, recordMemorization, removeMemorized, saveGoal } from './memorization-service';

export function SurahProgressScreen() {
  const surah = surahOf(Number(useLocalSearchParams<{ surah: string }>().surah));
  return (
    <Screen title={surah ? `Hafalan ${surah.name}` : 'Hafalan'} back="/tools/memorization" width="reading">
      {surah ? <Progress key={surah.number} surah={surah} /> : <StateView icon="search" title="Surah tidak ditemukan" message="Nomor surah hanya 1 sampai 114." />}
    </Screen>
  );
}

function Progress({ surah }: { surah: Surah }) {
  const router = useRouter();
  const { userId } = useAccount();
  const state = useAsync(
    useCallback(async () => {
      const [memorized, goal] = await Promise.all([fetchMemorized(surah.number), fetchGoal(surah.number)]);
      return { memorized: new Set(memorized.map((item) => item.ayah)), goal };
    }, [surah.number]),
  );
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saved, setSaved] = useState('');

  const toggle = async (ayah: number, done: boolean) => {
    const result = done ? await removeMemorized(userId, { surah: surah.number, ayah }) : await recordMemorization(surah.number, ayah, ayah, 'new', todayIso());
    setFailure(result);
    if (!result) await state.reload();
  };

  return (
    <AsyncView state={state}>
      {({ memorized, goal }) => (
        <>
          <Card style={styles.card}>
            <Text variant="title">
              {memorized.size} dari {surah.ayahs} ayat
            </Text>
            <ProgressBar value={memorized.size} max={surah.ayahs} label={`Hafalan ${surah.name}`} />
            <Button title="Baca surah ini" variant="secondary" onPress={() => router.navigate(readerHref({ surah: surah.number, ayah: 1 }))} />
          </Card>
          {saved !== '' && <Notice tone="success">{saved}</Notice>}
          <RangeForm
            key={memorized.size}
            surah={surah}
            next={firstMissing(memorized, surah.ayahs)}
            onSaved={async (from, to) => {
              setSaved(`${refLabel(surah.number, from, to)} tercatat. Murajaah pertama besok.`);
              await state.reload();
            }}
          />
          <Card style={styles.card}>
            <Text variant="subheading">Ayat</Text>
            <Text variant="helper">Hijau berarti sudah hafal. Tekan nomor ayat untuk mengubahnya.</Text>
            {failure && <Notice tone="error">{failure.message}</Notice>}
            <View style={styles.grid}>
              {Array.from({ length: surah.ayahs }, (_, index) => index + 1).map((ayah) => {
                const done = memorized.has(ayah);
                return (
                  <Pressable key={ayah} role="checkbox" aria-label={`Ayat ${ayah}`} aria-checked={done} onPress={() => void toggle(ayah, done)} style={[styles.cell, done && styles.done]}>
                    <Text variant="helper" style={done && styles.doneText}>
                      {ayah}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
          <GoalForm key={goal ?? 'baru'} surah={surah} goal={goal} userId={userId} reload={state.reload} />
        </>
      )}
    </AsyncView>
  );
}

const firstMissing = (memorized: Set<number>, ayahs: number) => {
  for (let ayah = 1; ayah <= ayahs; ayah += 1) if (!memorized.has(ayah)) return ayah;
  return 1;
};

type RangeProps = { surah: Surah; next: number; onSaved: (from: number, to: number) => Promise<void> };

function RangeForm({ surah, next, onSaved }: RangeProps) {
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { from: String(next), to: String(next) },
    (v) => {
      const [from, to] = [Number(v.from), Number(v.to)];
      if (!Number.isInteger(from) || from < 1 || from > surah.ayahs) return { from: `Isi angka 1 sampai ${surah.ayahs}.` };
      if (!Number.isInteger(to) || to < from || to > surah.ayahs) return { to: `Isi angka ${from} sampai ${surah.ayahs}.` };
      return {};
    },
    async (v) => {
      const [from, to] = [Number(v.from), Number(v.to)];
      const result = await recordMemorization(surah.number, from, to, 'new', todayIso());
      if (!result) await onSaved(from, to);
      return result;
    },
  );
  const field = (key: 'from' | 'to', label: string) => (
    <View style={styles.field}>
      <TextField label={label} icon="hash" keyboardType="number-pad" maxLength={3} value={values[key]} onChangeText={(text) => set(key, text.replace(/\D/g, ''))} error={errors[key]} />
    </View>
  );
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Catat hafalan baru</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <View style={styles.fields}>
        {field('from', 'Dari ayat')}
        {field('to', 'Sampai ayat')}
      </View>
      <Button title="Catat hafalan" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

type GoalProps = { surah: Surah; goal: string | null; userId: string; reload: () => Promise<void> };

function GoalForm({ surah, goal, userId, reload }: GoalProps) {
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { date: goal ? displayDate(goal) : '' },
    ({ date }) => {
      const iso = parseDateInput(date);
      return !iso ? { date: 'Tulis tanggal yang benar.' } : iso < todayIso() ? { date: 'Pilih hari ini atau sesudahnya.' } : {};
    },
    async ({ date }) => {
      const result = await saveGoal(surah.number, parseDateInput(date) ?? '');
      if (!result) await reload();
      return result;
    },
  );
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Target hafalan</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <DateField label="Selesai pada" value={values.date} onChangeText={(text) => set('date', text)} error={errors.date} />
      <Button title={goal ? 'Ubah target' : 'Pasang target'} variant="secondary" loading={submitting} onPress={handleSubmit} />
      {goal && (
        <ConfirmButton
          danger
          title="Hapus target"
          question="Hapus target ini?"
          message="Catatan hafalanmu tetap tersimpan."
          confirmLabel="Ya, hapus"
          onConfirm={async () => {
            const result = await deleteGoal(userId, surah.number);
            if (!result) await reload();
            return result;
          }}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  fields: { flexDirection: 'row', gap: spacing.md },
  field: { flex: 1, minWidth: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  cell: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.input, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  done: { borderColor: colors.primary, backgroundColor: colors.primary },
  doneText: { color: colors.white },
});

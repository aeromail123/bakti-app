import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { spacing } from '@/constants/theme';
import { formatDateLong, formatMonth } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { Reflection, ReflectionKind } from '@/types/database';

import { fetchEntries, KINDS, PAGE_SIZE, QUESTIONS } from '../journal-service';

export const entryTitle = ({ kind, entry_date }: Pick<Reflection, 'kind' | 'entry_date'>) =>
  kind === 'monthly' ? formatMonth(entry_date) : kind === 'weekly' ? `Pekan ${formatDateLong(entry_date)}` : formatDateLong(entry_date);

const preview = (entry: Reflection) => {
  const text = QUESTIONS[entry.kind].map(({ key }) => entry[key].trim()).find(Boolean) ?? '';
  return text.length > 90 ? `${text.slice(0, 90)}…` : text;
};

export function JournalScreen() {
  const router = useRouter();
  const [kind, setKind] = useState<ReflectionKind>('daily');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const state = useAsync(useCallback(() => fetchEntries(kind, limit), [kind, limit]));

  return (
    <Screen title="Jurnal Refleksi" subtitle="Tulisanmu privat. Orang tua dan admin tidak bisa membukanya di aplikasi." back="/activities" width="reading">
      <ChipTabs
        label="Jenis jurnal"
        options={KINDS}
        value={kind}
        onChange={(next) => {
          setKind(next);
          setLimit(PAGE_SIZE);
        }}
      />
      <Button title="Tulis jurnal" onPress={() => router.navigate(`/activities/journal/write?kind=${kind}`)} />
      <AsyncView state={state}>
        {(entries) => {
          const shown = entries.filter((entry) => entry.kind === kind);
          return (
            <Card style={styles.list}>
              {shown.length === 0 && (
                <StateView icon="edit-3" title="Belum ada tulisan" message="Satu kalimat jujur sudah cukup untuk memulai." />
              )}
              {shown.map((entry) => (
                <ListRow
                  key={entry.id}
                  link
                  icon="book"
                  title={entryTitle(entry)}
                  description={preview(entry)}
                  onPress={() => router.navigate(`/activities/journal/${entry.id}`)}
                />
              ))}
              {shown.length === limit && <Button title="Muat lebih banyak" variant="secondary" onPress={() => setLimit(limit + PAGE_SIZE)} />}
            </Card>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.xs } });

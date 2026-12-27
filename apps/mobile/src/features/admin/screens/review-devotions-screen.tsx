import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { DevotionList } from '@/features/devotions/devotion-parts';
import type { Decision } from '@/features/devotions/rules';
import { useDevotions } from '@/features/devotions/use-devotions';

const FILTERS = [
  { value: 'waiting', label: 'Belum diperiksa' },
  { value: 'rejected', label: 'Perlu diperbaiki' },
  { value: 'approved', label: 'Disetujui' },
] as const satisfies readonly { value: Decision | 'waiting'; label: string }[];

export function ReviewDevotionsScreen() {
  const state = useDevotions();
  const [filter, setFilter] = useState<Decision | 'waiting'>('waiting');
  return (
    <Screen title="Periksa Doa & Dzikir" subtitle="Buka satu bacaan untuk menyetujui atau memberi catatan." back="/admin" width="reading">
      <AsyncView state={state}>
        {({ all }) => {
          const shown = all.filter((item) => (item.decision ?? 'waiting') === filter);
          const approved = all.filter((item) => item.decision === 'approved').length;
          return (
            <>
              <Card style={styles.card}>
                <Text>
                  {approved} dari {all.length} bacaan disetujui
                </Text>
                <ProgressBar value={approved} max={all.length} label="Kemajuan pemeriksaan" />
              </Card>
              <ChipTabs label="Status pemeriksaan" options={FILTERS} value={filter} onChange={setFilter} />
              <Card>{shown.length ? <DevotionList items={shown} /> : <StateView icon="inbox" title="Tidak ada" message="Tidak ada bacaan dengan status ini." />}</Card>
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });

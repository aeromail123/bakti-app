import { useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { spacing } from '@/constants/theme';
import { useArabicFont } from '@/features/quran/arabic-text';
import { readerHref } from '@/features/quran/quran-screen';
import { SurahList } from '@/features/quran/surah-list';
import { refLabel, SURAHS, surahOf } from '@/features/quran/surahs';
import { formatDateLong, todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { MemorizationKind } from '@/types/database';

import { fetchOverview, recordMemorization } from './memorization-service';
import type { AyahRange } from './ranges';

const TABS = [
  { value: 'review', label: 'Murajaah' },
  { value: 'surah', label: 'Surah' },
  { value: 'history', label: 'Riwayat' },
] as const;
const KIND_LABELS: Record<MemorizationKind, string> = { new: 'Hafalan baru', good: 'Murajaah lancar', again: 'Perlu diulang' };
const progressHref = (surah: number) => `/tools/memorization/${surah}` as Href;

type OverviewData = Awaited<ReturnType<typeof fetchOverview>>;

export function MemorizationScreen() {
  useArabicFont();
  const today = todayIso();
  const state = useAsync(useCallback(() => fetchOverview(today), [today]));
  return (
    <Screen title="Hafalan Al-Qur'an" subtitle="Catatan pribadimu. Tidak dibandingkan dengan siapa pun." back="/tools" width="reading">
      <AsyncView state={state}>{(data) => <Overview data={data} today={today} reload={state.reload} />}</AsyncView>
    </Screen>
  );
}

function Overview({ data, today, reload }: { data: OverviewData; today: string; reload: () => Promise<void> }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('review');
  const total = [...data.memorized.values()].reduce((sum, count) => sum + count, 0);
  const finished = SURAHS.filter((surah) => data.memorized.get(surah.number) === surah.ayahs).length;
  return (
    <>
      <Card style={styles.card}>
        <View style={styles.stats}>
          <Stat value={total} label="ayat hafal" />
          <Stat value={finished} label="surah selesai" />
          <Stat value={data.due.reduce((sum, range) => sum + range.to - range.from + 1, 0)} label="ayat perlu murajaah" />
        </View>
      </Card>
      {data.goals.map(({ surah, target_date }) => {
        const info = surahOf(surah);
        if (!info) return null;
        const done = data.memorized.get(surah) ?? 0;
        return (
          <Card key={surah} style={styles.card}>
            <Text variant="subheading">Target: {info.name}</Text>
            <Text variant="helper">
              {done} dari {info.ayahs} ayat · {done === info.ayahs ? 'Selesai, alhamdulillah' : `sampai ${formatDateLong(target_date)}`}
            </Text>
            <ProgressBar value={done} max={info.ayahs} label={`Hafalan ${info.name}`} />
            <Button title="Catat progres" variant="secondary" aria-label={`Catat progres ${info.name}`} onPress={() => router.navigate(progressHref(surah))} />
          </Card>
        );
      })}
      <ChipTabs label="Bagian hafalan" options={TABS} value={tab} onChange={setTab} />
      {tab === 'review' && <Review data={data} hasAny={total > 0} today={today} reload={reload} onStart={() => setTab('surah')} />}
      {tab === 'surah' && (
        <Card style={styles.card}>
          <SurahList detail={({ number, ayahs }) => `${data.memorized.get(number) ?? 0} dari ${ayahs} ayat`} onPress={({ number }) => router.navigate(progressHref(number))} />
        </Card>
      )}
      {tab === 'history' && (
        <Card style={styles.card}>
          {data.log.length === 0 && <StateView icon="clock" title="Belum ada riwayat" message="Catatan hafalan dan murajaah akan muncul di sini." />}
          {data.log.map((item) => (
            <View key={item.id}>
              <Text variant="label">{refLabel(item.surah, item.from_ayah, item.to_ayah)}</Text>
              <Text variant="helper">
                {KIND_LABELS[item.kind]} · {formatDateLong(item.logged_on)}
              </Text>
            </View>
          ))}
        </Card>
      )}
    </>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="title">{value}</Text>
      <Text variant="helper">{label}</Text>
    </View>
  );
}

type ReviewProps = { data: OverviewData; hasAny: boolean; today: string; reload: () => Promise<void>; onStart: () => void };

function Review({ data, hasAny, today, reload, onStart }: ReviewProps) {
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const record = async ({ surah, from, to }: AyahRange, kind: MemorizationKind) => {
    setSaving(true);
    const result = await recordMemorization(surah, from, to, kind, today);
    setFailure(result);
    if (!result) await reload();
    setSaving(false);
  };
  return (
    <>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {data.due.length === 0 && (
        <Card>
          {hasAny ? (
            <StateView
              icon="check-circle"
              title="Tidak ada murajaah hari ini"
              message={data.nextReview ? `Berikutnya ${formatDateLong(data.nextReview)}.` : 'Semua sudah kamu ulang.'}
            />
          ) : (
            <StateView icon="bookmark" title="Belum ada hafalan tercatat" message="Pilih surah, lalu catat ayat yang sudah kamu hafal." action={{ label: 'Pilih surah', onPress: onStart }} />
          )}
        </Card>
      )}
      {data.due.map((range) => {
        const label = refLabel(range.surah, range.from, range.to);
        return (
          <Card key={label} style={styles.card}>
            <Text variant="subheading">{label}</Text>
            <TextLink href={readerHref({ surah: range.surah, ayah: range.from })} aria-label={`Buka ${label}`}>
              Buka ayatnya
            </TextLink>
            <View style={styles.actions}>
              <View style={styles.action}>
                <Button title="Lancar" aria-label={`${label} lancar`} disabled={saving} onPress={() => void record(range, 'good')} />
              </View>
              <View style={styles.action}>
                <Button title="Ulang lagi" aria-label={`${label} perlu diulang`} variant="secondary" disabled={saving} onPress={() => void record(range, 'again')} />
              </View>
            </View>
          </Card>
        );
      })}
      <Text variant="helper">
        Jarak murajaah di aplikasi ini 1, 3, 7, 14, lalu 30 hari, dan kembali ke besok bila perlu diulang. Ini hanya alat bantu; ikuti jadwal dari gurumu bila ada. Pengingat ke HP belum tersedia.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, minWidth: 0 },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1, minWidth: 0 },
});

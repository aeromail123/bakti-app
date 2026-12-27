import { useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { useArabicFont } from './arabic-text';
import { fetchBookmarks, fetchLastRead } from './quran-service';
import { QuranSourceNote } from './source-note';
import { SurahList } from './surah-list';
import { JUZ, refLabel, type AyahRef } from './surahs';

const TABS = [
  { value: 'surah', label: 'Surah' },
  { value: 'juz', label: 'Juz' },
  { value: 'bookmark', label: 'Bookmark' },
] as const;

export const readerHref = ({ surah, ayah }: AyahRef): Href => `/tools/quran/${surah}?ayah=${ayah}` as Href;

export function QuranScreen() {
  const router = useRouter();
  useArabicFont();
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('surah');
  const state = useAsync(useCallback(async () => ({ ...(await fetchLastRead()), bookmarks: await fetchBookmarks() }), []));
  const open = (ref: AyahRef) => router.navigate(readerHref(ref));
  const lastRead = state.data?.lastRead;

  return (
    <Screen title="Al-Qur'an" back="/tools" width="reading">
      {lastRead && (
        <Card style={styles.card}>
          <Text variant="helper">Terakhir dibaca</Text>
          <Text variant="title">{refLabel(lastRead.surah, lastRead.ayah)}</Text>
          <Button title="Lanjutkan membaca" onPress={() => open(lastRead)} />
        </Card>
      )}
      <ChipTabs label="Cara membuka" options={TABS} value={tab} onChange={setTab} />
      <Card style={styles.card}>
        {tab === 'surah' && <SurahList onPress={({ number }) => open({ surah: number, ayah: 1 })} />}
        {tab === 'juz' &&
          JUZ.map(({ juz, ...start }) => <ListRow key={juz} link icon="layers" title={`Juz ${juz}`} description={`Mulai ${refLabel(start.surah, start.ayah)}`} onPress={() => open(start)} />)}
        {tab === 'bookmark' && (
          <AsyncView state={state}>
            {({ bookmarks }) =>
              bookmarks.length ? (
                bookmarks.map((item) => (
                  <ListRow key={`${item.surah}:${item.ayah}`} link icon="bookmark" title={refLabel(item.surah, item.ayah)} onPress={() => open(item)} />
                ))
              ) : (
                <StateView icon="bookmark" title="Belum ada bookmark" message="Tekan ikon bookmark pada ayat yang ingin kamu buka lagi." />
              )
            }
          </AsyncView>
        )}
      </Card>
      <Card>
        <ListRow link icon="sliders" title="Pengaturan bacaan" description="Ukuran teks Arab dan terjemahan" onPress={() => router.navigate('/tools/quran/settings')} />
      </Card>
      <QuranSourceNote />
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });

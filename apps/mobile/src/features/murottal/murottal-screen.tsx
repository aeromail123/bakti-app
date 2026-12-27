import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { IconButton } from '@/components/ui/icon-button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useArabicFont } from '@/features/quran/arabic-text';
import { QuranSourceNote } from '@/features/quran/source-note';
import { SurahList } from '@/features/quran/surah-list';

import { MiniPlayer } from './mini-player';
import { player, usePlayer } from './player';
import { findQari, QARIS, qariStore, type QariKey } from './qaris';

export function useQari() {
  const { value: saved } = qariStore.use();
  return {
    qari: findQari(saved),
    choose: (key: QariKey) => {
      qariStore.set(key);
      player.setQari(key);
    },
  };
}

export function MurottalScreen() {
  const router = useRouter();
  useArabicFont();
  const { qari, choose } = useQari();
  const queue = usePlayer((state) => state.queue);
  const playing = usePlayer((state) => state.current?.surah ?? null);
  return (
    <Screen title="Murottal Al-Qur'an" subtitle="Tekan surah untuk memutarnya. Tekan tanda + agar surah itu diputar setelah yang sekarang selesai." back="/tools" width="reading" footer={<MiniPlayer />}>
      <Card style={styles.card}>
        <Text variant="label">Qari</Text>
        <ChipTabs wrap label="Pilihan qari" options={QARIS} value={qari.value} onChange={choose} />
      </Card>
      <Card style={styles.card}>
        <SurahList
          detail={({ number, ayahs }) => (number === playing ? 'Sedang diputar' : queue.includes(number) ? 'Dalam antrean' : `${ayahs} ayat`)}
          onPress={({ number }) => {
            player.playSurah(number, qari.value);
            router.navigate('/tools/murottal/player');
          }}
          trailing={({ number, name }) => <IconButton icon="plus" label={`Tambah ${name} ke antrean`} disabled={queue.includes(number)} onPress={() => player.enqueue(number)} />}
        />
      </Card>
      <QuranSourceNote audio />
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });

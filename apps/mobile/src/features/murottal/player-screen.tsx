import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { IconButton } from '@/components/ui/icon-button';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';
import { ArabicText, useArabicFont } from '@/features/quran/arabic-text';
import { readerHref } from '@/features/quran/quran-screen';
import { loadSurahText } from '@/features/quran/text';
import { surahOf, type AyahRef } from '@/features/quran/surahs';
import { useAsync } from '@/lib/use-async';
import { useCallback } from 'react';

import { useQari } from './murottal-screen';
import { player, usePlayer } from './player';
import { ayahTitle, PlayButton } from './player-controls';
import { QARIS } from './qaris';
import type { RepeatMode } from './queue';

const REPEAT: readonly { value: RepeatMode; label: string }[] = [
  { value: 'off', label: 'Tidak diulang' },
  { value: 'ayah', label: 'Ulangi ayat' },
  { value: 'surah', label: 'Ulangi surah' },
];
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export function PlayerScreen() {
  const router = useRouter();
  useArabicFont();
  const current = usePlayer((state) => state.current);
  return (
    <Screen title="Pemutar" back="/tools/murottal" width="form">
      {current ? (
        <Player current={current} />
      ) : (
        <Card>
          <StateView
            icon="headphones"
            title="Belum ada yang diputar"
            message="Pilih surah yang ingin kamu dengarkan."
            action={{ label: 'Pilih surah', onPress: () => router.replace('/tools/murottal') }}
          />
        </Card>
      )}
      <Options />
    </Screen>
  );
}

function Player({ current }: { current: AyahRef }) {
  const router = useRouter();
  const status = usePlayer((state) => state.status);
  const surah = surahOf(current.surah);
  const text = useAsync(useCallback(() => loadSurahText(current.surah), [current.surah])).data;
  const arabic = current.ayah === 0 ? text?.basmalah : text?.ayat[current.ayah - 1];
  return (
    <Card style={styles.card}>
      <View style={styles.cover}>
        <ArabicText size={40} center color={colors.white}>
          {surah?.arabic}
        </ArabicText>
      </View>
      <Text variant="title" style={styles.center} aria-live="polite">
        {ayahTitle(current)}
      </Text>
      {arabic && (
        <ArabicText size={26} center>
          {arabic}
        </ArabicText>
      )}
      <Time />
      {status === 'error' && <Notice tone="error">Audio gagal dimuat. Periksa koneksi internetmu, lalu tekan putar lagi.</Notice>}
      <View style={styles.controls}>
        <IconButton icon="skip-back" label="Ayat sebelumnya" size={56} onPress={() => player.skip(-1)} />
        <PlayButton size={72} />
        <IconButton icon="skip-forward" label="Ayat berikutnya" size={56} onPress={() => player.skip(1)} />
      </View>
      <ProgressBar value={current.ayah} max={surah?.ayahs ?? 1} label="Kemajuan surah" />
      <Text variant="helper" style={styles.center}>
        Ayat {current.ayah} dari {surah?.ayahs}
      </Text>
      <Button title="Baca surah ini" variant="secondary" onPress={() => router.navigate(readerHref({ surah: current.surah, ayah: Math.max(1, current.ayah) }))} />
    </Card>
  );
}

function Time() {
  const position = usePlayer((state) => Math.floor(state.position));
  const duration = usePlayer((state) => state.duration);
  return (
    <Text variant="helper" style={styles.center}>
      {clock(position)} / {clock(duration)}
    </Text>
  );
}

function Options() {
  const { qari, choose } = useQari();
  const repeat = usePlayer((state) => state.repeat);
  const queue = usePlayer((state) => state.queue);
  return (
    <>
      <Card style={styles.card}>
        <Text variant="label">Pengulangan</Text>
        <ChipTabs wrap label="Pengulangan" options={REPEAT} value={repeat} onChange={player.setRepeat} />
        <Text variant="label">Qari</Text>
        <ChipTabs wrap label="Pilihan qari" options={QARIS} value={qari.value} onChange={choose} />
        <Text variant="helper">Bacaan bisa berhenti saat layar terkunci atau aplikasi ditutup.</Text>
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Antrean</Text>
        {queue.length === 0 && <Text variant="helper">Kosong. Tekan tanda tambah pada daftar surah untuk memutarnya setelah surah ini.</Text>}
        {queue.map((number, index) => (
          <View key={`${number} ${index}`} style={styles.queued}>
            <Text variant="label" style={styles.flex}>
              {surahOf(number)?.name}
            </Text>
            <IconButton icon="x" label={`Hapus ${surahOf(number)?.name} dari antrean`} onPress={() => player.dequeue(index)} />
          </View>
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  cover: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl, borderRadius: 20, backgroundColor: colors.primaryDark },
  center: { textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  queued: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1, minWidth: 0 },
});

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { fetchMemorized, recordMemorization, removeMemorized } from '@/features/memorization/memorization-service';
import { MiniPlayer } from '@/features/murottal/mini-player';
import { useQari } from '@/features/murottal/murottal-screen';
import { player, usePlayer } from '@/features/murottal/player';
import { todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';

import { ArabicText, useArabicFont } from './arabic-text';
import { AyahAction, AyahGuide } from './ayah-actions';
import { readerHref } from './quran-screen';
import { fetchBookmarks, fetchLastRead, fetchTranslation, setBookmark, setLastRead } from './quran-service';
import { translationStyle, useGuideOpen, useQuranSettings } from './quran-settings-store';
import { QuranSourceNote } from './source-note';
import { ayahMark, surahOf, type Surah } from './surahs';
import { loadSurahText } from './text';

/** Ayat ditampilkan bertahap agar surah panjang tetap ringan di HP. */
const PAGE = 20;
const MODES = [
  { value: 'ayah', label: 'Per ayat' },
  { value: 'reading', label: 'Mode baca' },
] as const;
type Mode = (typeof MODES)[number]['value'];
type SurahText = Awaited<ReturnType<typeof loadSurahText>>;

export function ReaderScreen() {
  const params = useLocalSearchParams<{ surah: string; ayah?: string }>();
  const surah = surahOf(Number(params.surah));
  const start = Math.min(surah?.ayahs ?? 1, Math.max(1, Math.floor(Number(params.ayah)) || 1));
  if (!surah) {
    return (
      <Screen title="Al-Qur'an" back="/tools/quran">
        <StateView icon="search" title="Surah tidak ditemukan" message="Nomor surah hanya 1 sampai 114." />
      </Screen>
    );
  }
  // key: membuka surah atau ayat lain memulai halaman dari awal.
  return <Reader key={`${surah.number}:${start}`} surah={surah} start={start} />;
}

function Reader({ surah, start }: { surah: Surah; start: number }) {
  const fontReady = useArabicFont();
  const [mode, setMode] = useState<Mode>('ayah');
  const text = useAsync(useCallback(() => loadSurahText(surah.number), [surah.number]));
  return (
    <Screen title={surah.name} subtitle={`Surah ke-${surah.number} · ${surah.ayahs} ayat`} back="/tools/quran" width="reading" footer={<MiniPlayer />}>
      <ChipTabs label="Cara membaca" options={MODES} value={mode} onChange={setMode} />
      <AsyncView state={fontReady ? text : { ...text, data: null }}>{(data) => <Ayahs surah={surah} start={start} mode={mode} text={data} />}</AsyncView>
    </Screen>
  );
}

function usePersonal(surah: number) {
  return useAsync(
    useCallback(async () => {
      const [bookmarks, { lastRead }, memorized] = await Promise.all([fetchBookmarks(), fetchLastRead(), fetchMemorized(surah)]);
      return {
        bookmarks: new Set(bookmarks.filter((item) => item.surah === surah).map((item) => item.ayah)),
        lastRead: lastRead?.surah === surah ? lastRead.ayah : null,
        memorized: new Set(memorized.map((item) => item.ayah)),
      };
    }, [surah]),
  );
}

function Ayahs({ surah, start, mode, text }: { surah: Surah; start: number; mode: Mode; text: SurahText }) {
  const router = useRouter();
  const { userId } = useAccount();
  const { qari } = useQari();
  const settings = useQuranSettings();
  const { fontSize, translationSize, showTranslation } = settings;
  const guide = useGuideOpen();
  const translation = useAsync(useCallback(() => fetchTranslation(surah.number, surah.ayahs), [surah]));
  const personal = usePersonal(surah.number);
  const [range, setRange] = useState({ from: start, to: Math.min(surah.ayahs, start + PAGE - 1) });
  const [failure, setFailure] = useState<Failure | null>(null);

  // Mengikuti bacaan: ayat yang diputar selalu dimuat dan terlihat.
  const playing = usePlayer((state) => (state.current?.surah === surah.number ? state.current.ayah : null));
  const rows = useRef(new Map<number, unknown>());
  const from = playing && playing < range.from ? playing : range.from;
  const to = playing && playing > range.to ? Math.min(surah.ayahs, playing + PAGE) : range.to;
  useEffect(() => {
    if (!playing || mode !== 'ayah') return;
    // Hanya ada di web; di Android/iOS pemutar belum tersedia.
    (rows.current.get(playing) as Partial<HTMLElement> | undefined)?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, [playing, mode]);

  const save = async (action: Promise<Failure | null>) => {
    const result = await action;
    setFailure(result);
    await personal.reload();
  };
  const visible = text.ayat.slice(from - 1, to).map((arabic, index) => ({ ayah: from + index, arabic }));

  return (
    <>
      <View style={styles.tools}>
        {mode === 'ayah' && <Button title={guide.open ? 'Tutup panduan' : 'Panduan tombol'} variant="secondary" onPress={() => guide.setOpen(!guide.open)} />}
        <Button title="Ukuran teks" variant="secondary" onPress={() => router.navigate('/tools/quran/settings')} />
      </View>
      {mode === 'ayah' && guide.open && <AyahGuide />}
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {personal.failed && <Notice tone="error">Bookmark dan hafalanmu belum bisa dimuat. Teks tetap bisa dibaca.</Notice>}
      {mode === 'ayah' && showTranslation && translation.failed && (
        <>
          <Notice tone="error">Terjemahan belum bisa dimuat. Teks Arab tetap bisa dibaca.</Notice>
          <Button title="Muat ulang terjemahan" variant="secondary" onPress={() => void translation.reload()} />
        </>
      )}
      {from > 1 && <Button title="Tampilkan ayat sebelumnya" variant="secondary" onPress={() => setRange({ from: Math.max(1, from - PAGE), to })} />}
      {from === 1 && text.basmalah && (
        <ArabicText size={fontSize} center color={colors.primaryDark}>
          {text.basmalah}
        </ArabicText>
      )}
      {mode === 'reading' ? (
        <Card style={styles.card}>
          <ArabicText size={fontSize}>{visible.map(({ ayah, arabic }) => `${arabic} ${ayahMark(ayah)}`).join(' ')}</ArabicText>
        </Card>
      ) : (
        visible.map(({ ayah, arabic }) => {
          const ref = { surah: surah.number, ayah };
          const bookmarked = personal.data?.bookmarks.has(ayah) ?? false;
          const memorized = personal.data?.memorized.has(ayah) ?? false;
          const lastRead = personal.data?.lastRead === ayah;
          return (
            <View
              key={ayah}
              ref={(node) => {
                if (node) rows.current.set(ayah, node);
                else rows.current.delete(ayah);
              }}
              style={[styles.ayah, playing === ayah && styles.active]}>
              <View style={styles.number}>
                <Text variant="label" style={styles.numberText}>
                  {ayah}
                </Text>
              </View>
              <ArabicText size={fontSize}>{arabic}</ArabicText>
              {showTranslation && translation.data && <Text style={translationStyle(translationSize)}>{translation.data[ayah - 1]}</Text>}
              <View style={styles.actions}>
                <AyahAction icon="play" caption="Putar" label={`Putar ayat ${ayah}`} onPress={() => player.playAyah(ref, qari.value)} />
                <AyahAction
                  icon="bookmark"
                  caption="Bookmark"
                  label={`Bookmark ayat ${ayah}`}
                  pressed={bookmarked}
                  disabled={!personal.data}
                  onPress={() => void save(setBookmark(userId, ref, !bookmarked))}
                />
                <AyahAction
                  icon="flag"
                  caption="Terakhir dibaca"
                  label={`Tandai ayat ${ayah} terakhir dibaca`}
                  pressed={lastRead}
                  disabled={!personal.data}
                  onPress={() => void save(setLastRead(ref))}
                />
                <AyahAction
                  icon="check"
                  caption="Sudah hafal"
                  label={`Tandai ayat ${ayah} sudah hafal`}
                  pressed={memorized}
                  disabled={!personal.data}
                  onPress={() => void save(memorized ? removeMemorized(userId, ref) : recordMemorization(surah.number, ayah, ayah, 'new', todayIso()))}
                />
              </View>
            </View>
          );
        })
      )}
      {to < surah.ayahs ? (
        <Button title="Tampilkan ayat berikutnya" onPress={() => setRange({ from, to: Math.min(surah.ayahs, to + PAGE) })} />
      ) : (
        surah.number < 114 && <Button title={`Lanjut ke ${surahOf(surah.number + 1)?.name}`} onPress={() => router.replace(readerHref({ surah: surah.number + 1, ayah: 1 }))} />
      )}
      {from === 1 && surah.number > 1 && (
        <Button title={`Kembali ke ${surahOf(surah.number - 1)?.name}`} variant="secondary" onPress={() => router.replace(readerHref({ surah: surah.number - 1, ayah: 1 }))} />
      )}
      <QuranSourceNote />
    </>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.xl },
  ayah: { gap: spacing.md, padding: spacing.lg, borderRadius: radius.card, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  active: { borderColor: colors.secondary, backgroundColor: colors.greenLight },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderColor: colors.border },
  number: { minWidth: 40, height: 36, alignSelf: 'flex-start', borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenLight },
  numberText: { color: colors.primaryDark },
});

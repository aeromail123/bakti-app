import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextLink } from '@/components/ui/text-link';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { ArabicText, useArabicFont } from '@/features/quran/arabic-text';
import { readerHref } from '@/features/quran/quran-screen';
import type { Failure } from '@/lib/db';

import { AyahMeaning, reviewLabel, ReviewTag } from './devotion-parts';
import { reviewDevotion, setFavorite, type ReviewedDevotion } from './devotion-service';
import type { Decision } from './rules';
import { useDevotions } from './use-devotions';

/** "17:24" menjadi alamat pembaca Al-Qur'an pada ayat itu. */
function ayahHref(ref: string) {
  const [surah = 1, ayah = 1] = ref.split(':').map(Number);
  return readerHref({ surah, ayah });
}

export function DevotionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useArabicFont();
  const router = useRouter();
  const state = useDevotions();
  return (
    <Screen title={state.data?.wisdom.some((wisdom) => wisdom.id === id) ? 'Hikmah' : 'Bacaan'} back="/tools/doa" width="reading">
      <AsyncView state={state}>
        {({ all, favorites, categories }) => {
          const item = all.find((devotion) => devotion.id === id);
          if (!item) return <StateView icon="search" title="Bacaan tidak ditemukan" message="Mungkin sudah diperbarui atau masih diperiksa." />;
          // Berpindah mengikuti urutan kategori, berguna untuk dzikir pagi dan petang.
          const siblings = categories.find((category) => category.items.some((other) => other.id === id))?.items ?? [];
          const next = siblings[siblings.findIndex((other) => other.id === id) + 1];
          return (
            <>
              <Reading key={item.id} item={item} favorite={favorites.some((favorite) => favorite.id === id)} reload={state.reload} />
              {next && <Button title={`Berikutnya: ${next.title}`} variant="secondary" onPress={() => router.replace(`/tools/doa/${next.id}`)} />}
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

function Reading({ item, favorite, reload }: { item: ReviewedDevotion; favorite: boolean; reload: () => Promise<void> }) {
  const { summary, userId } = useAccount();
  const [failure, setFailure] = useState<Failure | null>(null);
  const toggleFavorite = async () => {
    const result = await setFavorite(userId, item.id, !favorite);
    setFailure(result);
    if (!result) await reload();
  };
  return (
    <>
      <Card style={styles.card}>
        <Text variant="title">{item.title}</Text>
        <View style={styles.tags}>
          <ReviewTag decision={item.decision} />
        </View>
        {item.quote && item.ayah && (
          <View>
            <Text variant="label">Intisari</Text>
            <Text>{item.quote}</Text>
            <Text variant="helper">Ringkasan makna, bukan terjemahan ayat.</Text>
          </View>
        )}
        {item.note && <Text variant="label">{item.note}</Text>}
        {item.arabic && <ArabicText size={30}>{item.arabic}</ArabicText>}
        {item.latin && <Text style={styles.latin}>{item.latin}</Text>}
        {(item.meaning || item.ayah) && (
          <View>
            <Text variant="label">{item.meaning ? 'Arti' : 'Arti ayat lengkap'}</Text>
            {item.meaning ? <Text>{item.meaning}</Text> : item.ayah && <AyahMeaning ayah={item.ayah} />}
            {item.ayah && <TextLink href={ayahHref(item.ayah)}>Buka di Al-Qur&apos;an</TextLink>}
          </View>
        )}
        <View>
          <Text variant="label">Rujukan</Text>
          <Text>{item.source ?? (item.arabic ? 'Belum dicantumkan di sumbernya.' : 'Ditulis untuk BAKTI-QU. Bukan kutipan ayat, hadis, atau perkataan tokoh.')}</Text>
        </View>
        {failure && <Notice tone="error">{failure.message}</Notice>}
        <Button title={favorite ? 'Hapus dari favorit' : 'Simpan ke favorit'} variant="secondary" onPress={() => void toggleFavorite()} />
      </Card>
      {summary.permissions.includes('content.review') && <ReviewPanel item={item} reload={reload} />}
    </>
  );
}

/** Hanya untuk guru atau peninjau konten. */
function ReviewPanel({ item, reload }: { item: ReviewedDevotion; reload: () => Promise<void> }) {
  const [note, setNote] = useState(item.reviewNote);
  const [saving, setSaving] = useState<Decision | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const decide = async (decision: Decision) => {
    setSaving(decision);
    const result = await reviewDevotion(item.id, decision, note);
    setFailure(result);
    if (!result) await reload();
    setSaving(null);
  };
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Pemeriksaan guru</Text>
      <Text variant="helper">
        Status: {reviewLabel(item.decision)}. {item.quote ? 'Periksa apakah kalimatnya sesuai dengan makna ayat dan pantas disampaikan.' : 'Periksa teks Arab dan harakatnya, bacaan latin, arti, jumlah bacaan, dan rujukannya.'} Setelah disetujui, bacaan ini tampil
        untuk semua pengguna.
      </Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <TextArea label="Catatan perbaikan" value={note} onChangeText={setNote} maxLength={2000} hint="Wajib diisi bila perlu diperbaiki." />
      <Button title="Setujui" loading={saving === 'approved'} disabled={saving !== null} onPress={() => void decide('approved')} />
      <Button title="Perlu diperbaiki" variant="secondary" loading={saving === 'rejected'} disabled={saving !== null} onPress={() => void decide('rejected')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg, padding: spacing.xl },
  tags: { flexDirection: 'row' },
  latin: { fontStyle: 'italic' },
});

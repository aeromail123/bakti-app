import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Linking, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { fetchAyahMeaning, type ReviewedDevotion } from './devotion-service';
import type { Decision } from './rules';

export const reviewLabel = (decision: Decision | null) =>
  decision === 'approved' ? 'Sudah diperiksa guru' : decision === 'rejected' ? 'Perlu diperbaiki' : 'Belum diperiksa guru';

/** Yang sudah disetujui tidak perlu tanda. */
export const ReviewTag = ({ decision }: { decision: Decision | null }) => (decision === 'approved' ? null : <Tag>{reviewLabel(decision)}</Tag>);

export function DevotionList({ items }: { items: readonly ReviewedDevotion[] }) {
  const router = useRouter();
  return items.map((item) => (
    <ListRow
      key={item.id}
      link
      icon="message-circle"
      title={item.title}
      description={[item.note, item.decision !== 'approved' && reviewLabel(item.decision)].filter(Boolean).join(' · ')}
      onPress={() => router.navigate(`/tools/doa/${item.id}`)}
    />
  ));
}

/** Arti ayat lengkap; potongan doanya bisa lebih pendek dari ayatnya. */
export function AyahMeaning({ ayah }: { ayah: string }) {
  const state = useAsync(useCallback(() => fetchAyahMeaning(ayah), [ayah]));
  if (state.failed) {
    return (
      <Text role="button" onPress={() => void state.reload()} style={styles.link}>
        Arti belum bisa dimuat. Tekan untuk mencoba lagi.
      </Text>
    );
  }
  return state.data ? <Text>{state.data}</Text> : <Text variant="helper">Memuat arti…</Text>;
}

export function DevotionSources() {
  const link = (label: string, url: string) => (
    <Text variant="helper" role="link" onPress={() => void Linking.openURL(url)} style={styles.link}>
      {label}
    </Text>
  );
  return (
    <Card style={styles.card}>
      <Text variant="label">Sumber</Text>
      <Text variant="helper">Kumpulan doa dan dzikir: {link('dua-dhikr oleh Fitrahive', 'https://github.com/fitrahive/dua-dhikr')} (lisensi MIT).</Text>
      <Text variant="helper">
        Ayat Al-Qur&apos;an: {link('Tanzil Project', 'https://tanzil.net')}. Arti ayat: Kementerian Agama RI, lewat {link('AlQuran.cloud', 'https://alquran.cloud')}.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, padding: spacing.xl },
  link: { color: colors.primaryDark, textDecorationLine: 'underline' },
});

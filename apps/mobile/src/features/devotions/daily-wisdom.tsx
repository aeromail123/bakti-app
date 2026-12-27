import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { colors, fonts, spacing } from '@/constants/theme';
import { todayIso } from '@/lib/date';

import { ReviewTag } from './devotion-parts';
import { pickOfDay } from './rules';
import { useDevotions } from './use-devotions';

/** Hikmah harian di Beranda. Tidak tampil bila belum ada yang disetujui atau gagal dimuat. */
export function DailyWisdom() {
  const item = pickOfDay(useDevotions().data?.wisdom ?? [], todayIso());
  if (!item) return null;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text variant="subheading">Hikmah hari ini</Text>
        <ReviewTag decision={item.decision} />
      </View>
      <Text style={styles.quote}>{item.quote}</Text>
      {item.ayah ? (
        <TextLink href={`/tools/doa/${item.id}`} aria-label={`Baca ayat ${item.source}`}>
          Intisari {item.source} · Baca ayatnya
        </TextLink>
      ) : (
        <Text variant="helper">Kata penyemangat BAKTI-QU</Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  quote: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 29, color: colors.primaryDark },
  card: { gap: spacing.md, padding: spacing.xl },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
});

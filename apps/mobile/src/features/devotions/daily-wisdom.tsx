import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { TextLink } from '@/components/ui/text-link';
import { spacing } from '@/constants/theme';
import { ArabicText, useArabicFont } from '@/features/quran/arabic-text';
import { todayIso } from '@/lib/date';

import { AyahMeaning, ReviewTag } from './devotion-parts';
import { pickOfDay } from './rules';
import { useDevotions } from './use-devotions';

/** Hikmah harian di Beranda. Tidak tampil bila belum ada yang disetujui atau gagal dimuat. */
export function DailyWisdom() {
  useArabicFont();
  const item = pickOfDay(useDevotions().data?.wisdom ?? [], todayIso());
  if (!item) return null;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text variant="subheading">Hikmah hari ini</Text>
        <ReviewTag decision={item.decision} />
      </View>
      <ArabicText size={24}>{item.arabic}</ArabicText>
      {item.meaning ? <Text>{item.meaning}</Text> : item.ayah && <AyahMeaning ayah={item.ayah} />}
      <TextLink href={`/tools/doa/${item.id}`} aria-label={`Buka ${item.title}`}>
        {item.source}
      </TextLink>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
});

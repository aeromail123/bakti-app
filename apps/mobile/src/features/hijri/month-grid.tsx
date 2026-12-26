import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { addDays, addMonths, dateRange, dayName, formatDateLong, startOfWeek, todayIso } from '@/lib/date';
import type { HijriMonth } from '@/types/database';

import { formatHijri, hijriRange, isDecidedByIsbat, islamicDays, toHijri } from './hijri';

type Props = { month: string; hijri: readonly HijriMonth[]; /** Tanggal yang diberi bintang. */ marked?: readonly string[] };

/** Kisi satu bulan Masehi dengan tanggal Hijriah kecil di bawahnya. */
export function MonthGrid({ month, hijri, marked = [] }: Props) {
  const today = todayIso();
  const until = addMonths(month, 1);
  const firstMonday = startOfWeek(month);
  const range = hijriRange(month, addDays(until, -1), hijri);
  const special = new Map(islamicDays(month, until, hijri).map(({ date, name }) => [date, name]));
  return (
    <View style={styles.wrapper}>
      {range && (
        <Text variant="helper" style={styles.center}>
          {range}
        </Text>
      )}
      <View style={styles.grid}>
        {dateRange(firstMonday, addDays(firstMonday, 7)).map((date) => (
          <View key={`hari ${date}`} style={styles.head}>
            <Text variant="caption">{dayName(date).slice(0, 3)}</Text>
          </View>
        ))}
        {dateRange(firstMonday, month).map((date) => (
          <View key={date} style={styles.cell} />
        ))}
        {dateRange(month, until).map((date) => {
          const hijriDate = toHijri(date, hijri);
          const name = special.get(date);
          const label = [`${dayName(date)}, ${formatDateLong(date)}`, hijriDate && formatHijri(hijriDate), name, marked.includes(date) && 'ada kegiatan'];
          return (
            <View key={date} role="img" aria-label={label.filter(Boolean).join(', ')} style={[styles.cell, name !== undefined && styles.special, date === today && styles.today]}>
              <Text variant="label">{Number(date.slice(8))}</Text>
              <Text variant="caption">{hijriDate?.day ?? ' '}</Text>
              {marked.includes(date) && <Feather name="star" size={10} color={colors.primary} style={styles.star} />}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Daftar hari besar Islam pada satu bulan Masehi. */
export function IslamicDays({ month, hijri }: Omit<Props, 'marked'>) {
  const until = addMonths(month, 1);
  const days = islamicDays(month, until, hijri);
  const complete = toHijri(month, hijri) && toHijri(addDays(until, -1), hijri);
  return (
    <Card style={styles.list}>
      <Text variant="subheading">Hari besar Islam</Text>
      {days.map(({ date, name, hijri: hijriDate }) => (
        <View key={date}>
          <Text variant="label">{name}</Text>
          <Text variant="helper">
            {dayName(date)}, {formatDateLong(date)} · {formatHijri(hijriDate)}
          </Text>
          {isDecidedByIsbat(hijriDate.month) && <Text variant="helper">Tanggal resminya mengikuti sidang isbat.</Text>}
        </View>
      ))}
      {!days.length && complete && <Text variant="helper">Tidak ada pada bulan ini.</Text>}
      {!complete && <Text variant="helper">Kalender Hijriah untuk sebagian atau seluruh bulan ini belum tersedia.</Text>}
      <Text variant="helper">Mengikuti kalender Kemenag RI. Tanggal Hijriah berganti saat Maghrib.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  center: { textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  head: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: spacing.xs },
  cell: { width: `${100 / 7}%`, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'transparent', borderRadius: radius.input },
  special: { backgroundColor: colors.goldLight },
  today: { borderColor: colors.primary },
  star: { position: 'absolute', top: 4, right: 4 },
  list: { gap: spacing.md, padding: spacing.xl },
});

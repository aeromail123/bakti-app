import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { LocationBar } from '@/features/location/location-bar';
import { LocationGate } from '@/features/location/location-gate';
import type { SavedLocation } from '@/features/location/location-store';
import { addDays, dayName, formatDateLong } from '@/lib/date';
import { useNow } from '@/lib/use-now';

import { usePrayerSettings } from './prayer-settings-store';
import { dateIn, formatCountdown, formatTime, METHODS, nextPrayer, PRAYER_LABELS, prayerTimesOn, zoneLabel, type PrayerKey } from './prayer-times';

export function PrayerScreen() {
  return (
    <Screen title="Waktu Shalat" back="/tools" width="reading">
      <LocationGate purpose="menghitung waktu shalat">{(location) => <Schedule location={location} />}</LocationGate>
    </Screen>
  );
}

const ICONS: Record<PrayerKey, 'sunrise' | 'sun' | 'sunset' | 'moon' | 'cloud'> = {
  fajr: 'cloud',
  sunrise: 'sunrise',
  dhuhr: 'sun',
  asr: 'sun',
  maghrib: 'sunset',
  isha: 'moon',
};

function Schedule({ location }: { location: SavedLocation }) {
  const router = useRouter();
  const now = useNow();
  const settings = usePrayerSettings();
  const [offset, setOffset] = useState(0);
  const { timeZone } = location;
  const today = dateIn(now, timeZone);
  const date = addDays(today, offset);
  const next = nextPrayer(now, location, settings);
  const official = settings.method === 'kemenag' && location.official;

  return (
    <>
      <LocationBar location={location} />
      <Card style={styles.card}>
        <View style={styles.dates}>
          <DateButton icon="chevron-left" label="Hari sebelumnya" onPress={() => setOffset(offset - 1)} />
          <View style={styles.date} aria-live="polite">
            <Text variant="subheading" style={styles.center}>
              {offset === 0 ? 'Hari ini' : offset === 1 ? 'Besok' : dayName(date)}
            </Text>
            <Text variant="helper" style={styles.center}>
              {dayName(date)}, {formatDateLong(date)}
            </Text>
          </View>
          <DateButton icon="chevron-right" label="Hari berikutnya" onPress={() => setOffset(offset + 1)} />
        </View>
        {prayerTimesOn(date, location, settings).map(({ key, time }) => {
          const upcoming = next !== null && time?.getTime() === next.time.getTime();
          const color = upcoming ? colors.white : key === 'sunrise' ? colors.textSecondary : colors.text;
          return (
            <View key={key} style={[styles.row, upcoming && styles.upcoming]}>
              <Feather name={ICONS[key]} size={20} color={upcoming ? colors.white : colors.primary} />
              <Text style={[styles.name, { color }]}>{PRAYER_LABELS[key]}</Text>
              <View>
                <Text style={[styles.time, { color }]}>{time ? formatTime(time, timeZone) : 'Tidak ada'}</Text>
                {upcoming && next && <Text style={styles.countdown}>{formatCountdown(next.time.getTime() - now.getTime())}</Text>}
              </View>
            </View>
          );
        })}
        <Text variant="caption">{official ? `Mengikuti jadwal Kemenag untuk ${location.name}. ` : ''}Waktu {zoneLabel(timeZone)}. Terbit adalah batas akhir Subuh, bukan waktu shalat.</Text>
      </Card>
      <Card>
        <ListRow
          link
          icon="sliders"
          title="Metode dan pengingat"
          description={METHODS[settings.method].label}
          onPress={() => router.navigate('/tools/prayer/settings')}
        />
      </Card>
      <Text variant="helper">Jadwal dihitung di perangkatmu dan bisa berbeda sekitar 1 menit dari jadwal resmi. Utamakan adzan dan jadwal masjid di daerahmu.</Text>
    </>
  );
}

function DateButton({ icon, label, onPress }: { icon: 'chevron-left' | 'chevron-right'; label: string; onPress: () => void }) {
  return (
    <Pressable role="button" aria-label={label} onPress={onPress} style={({ pressed }) => [styles.dateButton, pressed && styles.pressed]}>
      <Feather name={icon} size={22} color={colors.primaryDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  center: { textAlign: 'center' },
  dates: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  date: { flex: 1 },
  dateButton: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenLight },
  pressed: { backgroundColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.input },
  upcoming: { backgroundColor: colors.primaryDark },
  name: { flex: 1, fontFamily: fonts.medium },
  time: { fontFamily: fonts.semibold, textAlign: 'right', fontVariant: ['tabular-nums'] },
  countdown: { fontSize: 13, lineHeight: 18, textAlign: 'right', color: colors.white, fontVariant: ['tabular-nums'] },
});

import Feather from '@expo/vector-icons/Feather';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { locationStore, type SavedLocation } from '@/features/location/location-store';
import { useNow } from '@/lib/use-now';

import { MosqueArt } from './mosque-art';
import { usePrayerSettings } from './prayer-settings-store';
import { formatCountdown, formatTime, nextPrayer, PRAYER_LABELS, zoneLabel } from './prayer-times';

/** Shalat berikutnya dan hitung mundurnya. Bila lokasi belum ada, mengajak mengaturnya. */
export function NextPrayerCard() {
  const { ready, value: location } = locationStore.use();
  if (!ready) return null;
  if (location) return <Countdown location={location} />;
  return (
    <Link href="/tools/location" asChild>
      <Pressable aria-label="Atur lokasi untuk melihat waktu shalat" style={styles.card}>
        <View style={styles.text}>
          <Text variant="subheading">Waktu shalat di tempatmu</Text>
          <Text variant="helper">Atur lokasi untuk melihat jadwal dan hitung mundurnya.</Text>
        </View>
        <Feather name="chevron-right" size={22} color={colors.primaryDark} />
      </Pressable>
    </Link>
  );
}

function Countdown({ location }: { location: SavedLocation }) {
  const now = useNow();
  const settings = usePrayerSettings();
  const next = nextPrayer(now, location, settings);
  if (!next) return null;
  const time = `${formatTime(next.time, location.timeZone)} ${zoneLabel(location.timeZone)}`;
  return (
    <Link href="/tools/prayer" asChild>
      <Pressable aria-label={`Shalat berikutnya ${PRAYER_LABELS[next.key]} pukul ${time}, ${location.name}. Lihat jadwal`} style={styles.card}>
        <View style={styles.text}>
          <Text variant="label">Shalat berikutnya</Text>
          <Text style={styles.name}>{PRAYER_LABELS[next.key]}</Text>
          <Text style={styles.countdown}>{formatCountdown(next.time.getTime() - now.getTime())}</Text>
          <Text variant="helper">
            {next.tomorrow ? 'Besok pukul' : 'Pukul'} {time} · {location.name}
          </Text>
        </View>
        <MosqueArt />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    backgroundColor: colors.greenLight,
  },
  text: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.headingBold, fontSize: 24, lineHeight: 32, color: colors.primaryDark },
  countdown: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 32, color: colors.text, fontVariant: ['tabular-nums'] },
});

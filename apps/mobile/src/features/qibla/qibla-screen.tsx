import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { colors, fonts, spacing } from '@/constants/theme';
import { LocationBar } from '@/features/location/location-bar';
import { LocationGate } from '@/features/location/location-gate';
import type { SavedLocation } from '@/features/location/location-store';
import { useBreakpoint } from '@/lib/use-breakpoint';

import { describeCompass } from './accuracy';
import { Compass } from './compass';
import { angleDifference, compassName, distanceKm, KAABA, qiblaBearing } from './qibla';
import { useHeading } from './use-heading';

const ALIGNED_WITHIN = 5; // derajat

export function QiblaScreen() {
  return (
    <Screen title="Arah Kiblat" back="/tools">
      <LocationGate purpose="menghitung arah kiblat">{(location) => <QiblaFinder location={location} />}</LocationGate>
    </Screen>
  );
}

function QiblaFinder({ location }: { location: SavedLocation }) {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const wide = useBreakpoint() === 'desktop';
  const { state, start } = useHeading(location);

  const qibla = qiblaBearing(location);
  const active = state.status === 'active';
  const turn = active ? angleDifference(state.heading, qibla) : 0;
  const aligned = active && Math.abs(turn) <= ALIGNED_WITHIN;
  const size = wide ? Math.min(380, height * 0.6, width * 0.34) : Math.min(width - 2 * spacing.lg, 340);

  const compass = (
    <View style={[styles.compass, wide && styles.wideCompass]}>
      <Compass size={size} qibla={qibla} heading={active ? state.heading : 0} aligned={aligned} />
      <Text variant="subheading" style={styles.center}>
        {!active
          ? 'Utara berada di atas kompas ini'
          : aligned
            ? 'Kamu menghadap kiblat'
            : `Putar ke ${turn > 0 ? 'kanan' : 'kiri'} ${Math.round(Math.abs(turn))}°`}
      </Text>
      <Text variant="helper" aria-live="polite" style={styles.center}>
        {describeCompass(state)}
      </Text>
    </View>
  );

  const panel = (
    <View style={[styles.panel, wide && styles.widePanel]}>
      <LocationBar location={location} />
      {state.status === 'needs-tap' && <Button title="Aktifkan kompas" onPress={() => void start()} />}
      {state.status === 'denied' && (
        <Notice tone="error">Kompas tidak bisa dipakai karena izinnya ditolak. Tutup lalu buka lagi halaman ini di browser untuk mencoba lagi.</Notice>
      )}
      {state.status === 'unavailable' && (
        <Notice tone="info">Jarum tidak bergerak karena tidak ada sensor kompas. Gunakan sudut di bawah bersama kompas lain, atau buka halaman ini di HP.</Notice>
      )}
      {active && state.accuracy === 'low' && <Notice tone="info">Kompas belum akurat. Kalibrasi dulu sebelum dipakai.</Notice>}
      <Card style={styles.angle}>
        <Text style={styles.degrees}>{Math.round(qibla)}°</Text>
        <View style={styles.angleText}>
          <Text variant="label">Arah kiblat ({compassName(qibla)})</Text>
          <Text variant="helper">Dari utara sejati, searah jarum jam. Jarak {Math.round(distanceKm(location, KAABA)).toLocaleString('id-ID')} km.</Text>
        </View>
      </Card>
      <Button title="Kalibrasi Kompas" onPress={() => router.navigate('/tools/qibla/calibrate')} />
      <Button title="Lihat di Peta" variant="secondary" onPress={() => router.navigate('/tools/qibla/map')} />
      <Card>
        <ListRow link icon="info" title="Panduan penggunaan" description="Tips dan catatan akurasi" onPress={() => router.navigate('/tools/qibla/help')} />
      </Card>
    </View>
  );

  return (
    <View style={wide ? styles.columns : styles.stack}>
      {compass}
      {panel}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xl },
  columns: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  compass: { gap: spacing.sm, alignItems: 'center' },
  wideCompass: { flex: 1 },
  panel: { gap: spacing.lg },
  widePanel: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  angle: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, backgroundColor: colors.greenLight },
  degrees: { fontFamily: fonts.headingBold, fontSize: 34, lineHeight: 44, color: colors.primaryDark },
  angleText: { flex: 1, minWidth: 0 },
});

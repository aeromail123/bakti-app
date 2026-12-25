import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';
import { LocationGate } from '@/features/location/location-gate';
import type { SavedLocation } from '@/features/location/location-store';

import { describeCompass } from './accuracy';
import { useHeading } from './use-heading';

/** Kalibrasi dilakukan sistem HP saat perangkat digerakkan; layar ini memandu dan menampilkan hasilnya. */
export function CalibrateScreen() {
  return (
    <Screen title="Kalibrasi Kompas" back="/tools/qibla" width="form">
      <LocationGate purpose="menghitung arah kiblat">{(location) => <Guide location={location} />}</LocationGate>
    </Screen>
  );
}

function Guide({ location }: { location: SavedLocation }) {
  const router = useRouter();
  const { state, start } = useHeading(location);
  return (
    <>
      <View style={styles.art}>
        <CalibrationArt />
      </View>
      <View style={styles.text}>
        <Text variant="subheading" style={styles.center}>
          Gerakkan HP membentuk angka 8
        </Text>
        <Text style={styles.center}>Pegang HP dengan nyaman, lalu gerakkan perlahan 2 sampai 3 kali.</Text>
      </View>
      <Card style={styles.card}>
        <Text>✓ Jauhkan dari magnet, logam, dan casing bermagnet</Text>
        <Text>✓ Lakukan di tempat terbuka bila memungkinkan</Text>
        <Text>✓ Pegang HP mendatar saat membaca arah</Text>
      </Card>
      {state.status === 'unavailable' ? (
        <Notice tone="info">Perangkat ini tidak punya sensor kompas, jadi tidak ada yang perlu dikalibrasi. Buka halaman ini di HP.</Notice>
      ) : (
        <Card style={styles.card}>
          <Text variant="label" aria-live="polite">
            {describeCompass(state)}
          </Text>
          {state.status === 'active' && (
            <Text variant="helper">HP-mu menghadap {Math.round(state.heading) % 360}°. Angka ini berubah saat HP diputar.</Text>
          )}
        </Card>
      )}
      {state.status === 'needs-tap' && <Button title="Mulai Kalibrasi" onPress={() => void start()} />}
      {state.status !== 'needs-tap' && (
        <Button title="Selesai" onPress={() => (router.canGoBack() ? router.back() : router.replace('/tools/qibla'))} />
      )}
      <Card>
        <ListRow link icon="info" title="Panduan penggunaan" onPress={() => router.navigate('/tools/qibla/help')} />
      </Card>
    </>
  );
}

function CalibrationArt() {
  return (
    <Svg width={200} height={200} viewBox="0 0 200 200" aria-hidden>
      <Circle cx={100} cy={100} r={98} fill={colors.greenLight} />
      <Path
        d="M100 100 C70 62 28 66 28 100 C28 134 70 138 100 100 C130 62 172 66 172 100 C172 134 130 138 100 100 Z"
        fill="none"
        stroke={colors.primary}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray="14 10"
      />
      <Rect x={76} y={52} width={48} height={96} rx={10} fill={colors.text} transform="rotate(-12 100 100)" />
      <Rect x={81} y={60} width={38} height={78} rx={4} fill={colors.white} transform="rotate(-12 100 100)" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  art: { alignItems: 'center' },
  text: { gap: spacing.sm },
  center: { textAlign: 'center' },
  card: { gap: spacing.sm },
});

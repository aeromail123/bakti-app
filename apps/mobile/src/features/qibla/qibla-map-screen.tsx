import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Text as SvgText } from 'react-native-svg';

import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { colors, fonts, spacing } from '@/constants/theme';
import { LocationBar } from '@/features/location/location-bar';
import { LocationGate } from '@/features/location/location-gate';
import type { SavedLocation } from '@/features/location/location-store';

import { LAND } from './land.data';
import { landPaths, project } from './map-projection';
import { compassName, distanceKm, KAABA, qiblaBearing } from './qibla';

export function QiblaMapScreen() {
  return (
    <Screen title="Kiblat di Peta" back="/tools/qibla" width="reading">
      <LocationGate purpose="menggambar arah kiblat">{(location) => <QiblaMap location={location} />}</LocationGate>
    </Screen>
  );
}

const RADIUS = 100;

function QiblaMap({ location }: { location: SavedLocation }) {
  const { width, height } = useWindowDimensions();
  const { latitude, longitude } = location;
  const size = Math.max(260, Math.min(width - 4 * spacing.lg - 8, height * 0.7, 480));
  const distance = distanceKm(location, KAABA);
  const angle = qiblaBearing(location);
  const reach = Math.max(1000, distance * 1.2);
  const land = useMemo(() => landPaths(LAND, { latitude, longitude }, reach, RADIUS), [latitude, longitude, reach]);
  const kaaba = project(location, KAABA, reach, RADIUS);

  return (
    <>
      <LocationBar location={location} />
      <Card style={styles.card}>
        <View role="img" aria-label={`Peta arah kiblat dari ${location.name}, ${Math.round(angle)} derajat dari utara`} style={styles.map}>
          <Svg width={size} height={size} viewBox="-104 -104 208 208">
            <Defs>
              <ClipPath id="bumi">
                <Circle r={RADIUS} />
              </ClipPath>
            </Defs>
            <Circle r={RADIUS} fill="#E3F0F4" stroke={colors.primaryDark} strokeWidth={2} />
            <G clipPath="url(#bumi)">
              <Path d={land.filled} fill="#CFE3B4" stroke={colors.secondary} strokeWidth={0.4} />
              <Path d={land.outline} fill="none" stroke={colors.secondary} strokeWidth={0.8} />
            </G>
            <Line x1={0} y1={0} x2={0} y2={-92} stroke={colors.inputBorder} strokeWidth={0.8} strokeDasharray="3 3" />
            <Line x1={0} y1={0} x2={kaaba.x} y2={kaaba.y} stroke={colors.primaryDark} strokeWidth={2} />
            <Circle r={4} fill={colors.primary} stroke={colors.white} strokeWidth={1.5} />
            <Circle cx={kaaba.x} cy={kaaba.y} r={4.5} fill={colors.text} stroke={colors.gold} strokeWidth={2} />
            <Label x={0} y={-84} text="Utara" />
            <Label x={0} y={14} text="Kamu" />
            <Label x={kaaba.x} y={kaaba.y - 8} text="Ka’bah" />
          </Svg>
        </View>
        <Text variant="subheading" style={styles.center}>
          {Math.round(angle)}° ke arah {compassName(angle)}
        </Text>
        <Text style={styles.center}>Jarak ke Ka’bah sekitar {Math.round(distance).toLocaleString('id-ID')} km.</Text>
      </Card>
      <Text variant="helper">
        Kamu berada di tengah peta. Karena bumi bulat, bentuk daratan yang jauh tampak melengkung, tetapi arah garis dari tempatmu ke Ka’bah tepat. Peta ini
        digambar di perangkatmu tanpa mengirim lokasi ke layanan peta.
      </Text>
      <Text variant="caption">Garis daratan: Natural Earth.</Text>
    </>
  );
}

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  const common = { x, y, fontSize: 8.5, fontFamily: fonts.semibold, textAnchor: 'middle' as const };
  return (
    <>
      <SvgText {...common} stroke={colors.white} strokeWidth={3} strokeLinejoin="round">
        {text}
      </SvgText>
      <SvgText {...common} fill={colors.text}>
        {text}
      </SvgText>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  map: { alignItems: 'center' },
  center: { textAlign: 'center' },
});

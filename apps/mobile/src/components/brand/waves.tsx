import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';

/** Gelombang hijau dekoratif di bagian bawah layar. */
export function Waves({ height = 90 }: { height?: number }) {
  return (
    <View aria-hidden style={[styles.waves, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none">
        <Path d="M0 14 C80 0 140 62 230 58 C310 54 345 12 400 0 V100 H0 Z" fill={colors.lime} opacity={0.45} />
        <Path d="M0 40 C90 30 150 82 235 78 C315 74 350 40 400 26 V100 H0 Z" fill={colors.secondary} opacity={0.75} />
        <Path d="M0 74 C90 60 170 98 250 94 C320 90 360 66 400 56 V100 H0 Z" fill={colors.primary} opacity={0.8} />
      </Svg>
    </View>
  );
}

/** Lengkungan lembut di sudut kanan atas. */
export function CornerDecor({ size = 180 }: { size?: number }) {
  return (
    <View aria-hidden style={[styles.corner, { width: size, height: size }]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Path d="M8 0 C14 34 46 48 70 52 C88 56 96 72 100 92 V0 Z" fill={colors.lime} opacity={0.22} />
        <Path d="M58 0 C56 26 76 46 100 50 V0 Z" fill={colors.secondary} opacity={0.22} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  waves: { width: '100%', pointerEvents: 'none' },
  corner: { position: 'absolute', top: 0, right: 0, pointerEvents: 'none' },
});

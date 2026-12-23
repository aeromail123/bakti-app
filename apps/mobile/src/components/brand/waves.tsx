import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';

/** Gelombang hijau dekoratif di bagian bawah layar. */
export function Waves({ height = 76 }: { height?: number }) {
  return (
    <View aria-hidden style={[styles.waves, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none">
        <Path d="M0 30 C70 5 130 72 210 66 C290 60 330 8 400 0 V100 H0 Z" fill={colors.waveLight} />
        <Path d="M0 66 C80 40 150 88 220 82 C300 74 340 26 400 24 V100 H0 Z" fill={colors.waveDark} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ waves: { width: '100%', pointerEvents: 'none' } });

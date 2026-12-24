import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, fonts, radius } from '@/constants/theme';

import { Text } from './text';

type Props = { value: number; max: number; label: string };

const toPercent = (value: number, max: number) => (max > 0 ? Math.round(Math.min(1, Math.max(0, value / max)) * 100) : 0);
const a11y = ({ value, max, label }: Props) =>
  ({ role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value }) as const;

export function ProgressBar(props: Props) {
  return (
    <View {...a11y(props)} style={styles.track}>
      <View style={[styles.fill, { width: `${toPercent(props.value, props.max)}%` }]} />
    </View>
  );
}

export function ProgressRing({ size = 72, ...props }: Props & { size?: number }) {
  const percent = toPercent(props.value, props.max);
  const stroke = size * 0.12;
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  const circle = { cx: size / 2, cy: size / 2, r, strokeWidth: stroke, fill: 'none' };
  return (
    <View {...a11y(props)} style={[styles.ring, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle {...circle} stroke={colors.border} />
        <Circle
          {...circle}
          stroke={colors.primary}
          strokeLinecap={percent ? 'round' : 'butt'}
          strokeDasharray={`${(length * percent) / 100} ${length}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={[styles.percent, { fontSize: size * 0.22 }]}>{percent}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.primary },
  ring: { alignItems: 'center', justifyContent: 'center' },
  percent: { fontFamily: fonts.heading, color: colors.primaryDark },
});

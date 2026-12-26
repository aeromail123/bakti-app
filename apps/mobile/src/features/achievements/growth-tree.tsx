import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/constants/theme';

const GROUND = 176;
/** Tajuk pohon pada tahap terbesar; tahap lebih kecil memakai sebagian saja. */
const CANOPY = [
  { x: 100, y: 78, r: 34 },
  { x: 70, y: 92, r: 26 },
  { x: 130, y: 92, r: 26 },
  { x: 84, y: 56, r: 26 },
  { x: 118, y: 56, r: 26 },
  { x: 48, y: 108, r: 20 },
  { x: 152, y: 108, r: 20 },
  { x: 100, y: 36, r: 22 },
];
const FRUIT = [
  [72, 88],
  [104, 66],
  [132, 94],
  [90, 40],
  [118, 44],
  [52, 108],
  [148, 110],
] as const;

/**
 * Pohon pertumbuhan: enam tahap mengikuti level pencapaian. Level dihitung dari jumlah langkah, bukan
 * dari keaktifan terakhir, jadi pohon tidak layu saat pengguna berhenti sejenak dan tidak dipakai untuk menegurnya.
 */
export function GrowthTree({ level, name }: { level: number; name: string }) {
  const stage = Math.min(6, Math.max(1, level));
  return (
    <View role="img" aria-label={`Pohon pertumbuhan, tahap ${stage} dari 6: ${name}`} style={styles.frame}>
      <Svg width={200} height={200} viewBox="0 0 200 200">
        <Ellipse cx={100} cy={GROUND + 6} rx={64} ry={12} fill={colors.goldLight} />
        {stage === 1 && <Seed />}
        {stage === 2 && <Sprout />}
        {stage >= 3 && <Tree stage={stage} />}
      </Svg>
    </View>
  );
}

const Seed = () => (
  <>
    <Ellipse cx={100} cy={GROUND} rx={11} ry={8} fill={colors.goldText} />
    <Path d={`M100 ${GROUND - 7} C100 158 106 154 110 152`} stroke={colors.primary} strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
);

const Sprout = () => (
  <>
    <Path d={`M100 ${GROUND} V128`} stroke={colors.primary} strokeWidth={5} strokeLinecap="round" />
    <Path d="M100 142 C82 142 72 130 70 114 C88 114 100 124 100 142 Z" fill={colors.secondary} />
    <Path d="M100 130 C118 130 128 118 130 102 C112 102 100 112 100 130 Z" fill={colors.primary} />
  </>
);

function Tree({ stage }: { stage: number }) {
  const leaves = CANOPY.slice(0, [3, 5, 8, 8][stage - 3]);
  const half = [4, 6, 8, 9][stage - 3] ?? 9;
  return (
    <>
      {stage >= 4 && (
        <Path
          d={`M${100 - half} ${GROUND} C84 178 74 180 66 188 M${100 + half} ${GROUND} C116 178 126 180 134 188 M100 ${GROUND} V192`}
          stroke={colors.goldText}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      )}
      <Path d={`M${100 - half} ${GROUND + 2} L${100 - half / 2} 84 H${100 + half / 2} L${100 + half} ${GROUND + 2} Z`} fill={colors.goldText} />
      <Path d="M100 132 L74 100 M100 122 L126 100" stroke={colors.goldText} strokeWidth={half * 0.7} strokeLinecap="round" />
      {leaves.map(({ x, y, r }, index) => (
        <Circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={index % 3 === 1 ? colors.secondary : colors.primary} />
      ))}
      {stage === 6 && FRUIT.map(([x, y]) => <Circle key={`${x} ${y}`} cx={x} cy={y} r={6} fill={colors.gold} />)}
    </>
  );
}

const styles = StyleSheet.create({ frame: { alignItems: 'center' } });

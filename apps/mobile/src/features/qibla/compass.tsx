import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/constants/theme';

const CENTER = 100;
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const DIRECTIONS = [
  { label: 'U', angle: 0 },
  { label: 'T', angle: 90 },
  { label: 'S', angle: 180 },
  { label: 'B', angle: 270 },
];

type Props = { size: number; qibla: number; /** Arah hadap perangkat; 0 berarti utara di atas. */ heading: number; aligned: boolean };

/** Piringan berputar mengikuti arah hadap, sehingga jarum hijau selalu menunjuk kiblat yang sebenarnya. */
export function Compass({ size, qibla, heading, aligned }: Props) {
  return (
    <View role="img" aria-label={`Kompas. Arah kiblat ${Math.round(qibla)} derajat dari utara`} style={[styles.box, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Circle cx={CENTER} cy={CENTER} r={95} fill={colors.white} stroke={aligned ? colors.secondary : colors.primaryDark} strokeWidth={6} />
        <G transform={`rotate(${-heading} ${CENTER} ${CENTER})`}>
          {TICKS.map((angle) => (
            <Line
              key={angle}
              x1={CENTER}
              x2={CENTER}
              y1={12}
              y2={angle % 30 ? 16 : 20}
              stroke={angle % 30 ? colors.inputBorder : colors.text}
              strokeWidth={angle % 30 ? 0.8 : 1.6}
              transform={`rotate(${angle} ${CENTER} ${CENTER})`}
            />
          ))}
          {DIRECTIONS.map(({ label, angle }) => {
            const radians = (angle * Math.PI) / 180;
            const [x, y] = [CENTER + 68 * Math.sin(radians), CENTER - 68 * Math.cos(radians)];
            return (
              <SvgText
                key={label}
                x={x}
                y={y + 5.5}
                fontSize={16}
                fontFamily={fonts.heading}
                textAnchor="middle"
                fill={angle ? colors.text : colors.error}
                transform={`rotate(${heading} ${x} ${y})`}>
                {label}
              </SvgText>
            );
          })}
          <Path
            d="M100 24 L111 74 L100 67 L89 74 Z"
            fill={colors.primary}
            stroke={colors.white}
            strokeWidth={1.5}
            transform={`rotate(${qibla} ${CENTER} ${CENTER})`}
          />
        </G>
        <Kaaba />
      </Svg>
    </View>
  );
}

function Kaaba() {
  return (
    <G>
      <Path d="M100 80 L120 88 L100 96 L80 88 Z" fill="#3A3A3A" />
      <Path d="M80 88 L100 96 V124 L80 115 Z" fill="#1C1C1C" />
      <Path d="M120 88 L100 96 V124 L120 115 Z" fill="#2A2A2A" />
      <Path d="M80 95 L100 103 L120 95 V100 L100 108 L80 100 Z" fill={colors.gold} />
    </G>
  );
}

const styles = StyleSheet.create({ box: { alignSelf: 'center' } });

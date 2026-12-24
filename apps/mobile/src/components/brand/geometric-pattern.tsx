import { StyleSheet, View } from 'react-native';
import Svg, { G, Rect } from 'react-native-svg';

const CELL = 56;

/** Pola bintang segi delapan yang sangat halus. Letakkan di dalam wadah dengan overflow hidden. */
export function GeometricPattern({ columns = 5, rows = 4, color }: { columns?: number; rows?: number; color: string }) {
  const cells = Array.from({ length: columns * rows }, (_, i) => ({ x: (i % columns) * CELL, y: Math.floor(i / columns) * CELL }));
  return (
    <View aria-hidden style={styles.pattern}>
      <Svg width={columns * CELL} height={rows * CELL}>
        <G fill="none" stroke={color} strokeWidth={1.25}>
          {cells.map(({ x, y }) => (
            <G key={`${x}-${y}`}>
              <Rect x={x + 13} y={y + 13} width={30} height={30} />
              <Rect x={x + 13} y={y + 13} width={30} height={30} transform={`rotate(45 ${x + 28} ${y + 28})`} />
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ pattern: { position: 'absolute', top: 0, right: 0, pointerEvents: 'none' } });

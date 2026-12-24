import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';
import { addMonths, formatMonth } from '@/lib/date';

import { Text } from './text';

/** Judul bulan dengan tombol berpindah bulan. */
export function MonthHeader({ month, canGoNext = true, onChange }: { month: string; canGoNext?: boolean; onChange: (month: string) => void }) {
  const arrow = (icon: 'chevron-left' | 'chevron-right', label: string, months: number, disabled: boolean) => (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => onChange(addMonths(month, months))}
      style={[styles.arrow, disabled && styles.disabled]}>
      <Feather name={icon} size={22} color={colors.primaryDark} />
    </Pressable>
  );
  return (
    <View style={styles.row}>
      {arrow('chevron-left', 'Bulan sebelumnya', -1, false)}
      <Text variant="subheading">{formatMonth(month)}</Text>
      {arrow('chevron-right', 'Bulan berikutnya', 1, !canGoNext)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.35 },
});

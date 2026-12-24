import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = { label: string; value: number; min: number; max: number; onChange: (value: number) => void; format?: (value: number) => string };

/** Mengubah angka dengan tombol kurang dan tambah. */
export function Stepper({ label, value, min, max, onChange, format = String }: Props) {
  const button = (icon: 'minus' | 'plus', name: string, next: number) => {
    const disabled = next < min || next > max;
    return (
      <Pressable
        role="button"
        aria-label={`${name} ${label}`}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => onChange(next)}
        style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}>
        <Feather name={icon} size={20} color={colors.primaryDark} />
      </Pressable>
    );
  };
  return (
    <View style={styles.row}>
      {button('minus', 'Kurangi', value - 1)}
      <Text variant="label" aria-live="polite" style={styles.value}>
        {format(value)}
      </Text>
      {button('plus', 'Tambah', value + 1)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  button: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenLight },
  pressed: { backgroundColor: colors.border },
  disabled: { opacity: 0.4 },
  value: { minWidth: 64, textAlign: 'center' },
});

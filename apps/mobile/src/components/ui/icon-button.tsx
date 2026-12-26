import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet } from 'react-native';

import { colors } from '@/constants/theme';

import type { IconName } from './icon-badge';

type Props = {
  icon: IconName;
  /** Dibaca pembaca layar, karena tombolnya hanya ikon. */
  label: string;
  onPress: () => void;
  /** Untuk tombol yang menyala/mati. */
  pressed?: boolean;
  disabled?: boolean;
  size?: number;
  filled?: boolean;
};

export function IconButton({ icon, label, onPress, pressed, disabled = false, size = 44, filled = false }: Props) {
  const active = filled || pressed;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      {...(pressed === undefined ? null : { 'aria-pressed': pressed })}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { width: size, height: size, borderRadius: size / 2 }, active && styles.active, disabled && styles.disabled]}>
      <Feather name={icon} size={size * 0.45} color={active ? colors.white : colors.primaryDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: colors.primary },
  disabled: { opacity: 0.35 },
});

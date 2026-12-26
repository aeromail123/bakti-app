import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { colors, fonts, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  arrow?: boolean;
  /** Untuk pembaca layar, bila judulnya kurang jelas tanpa melihat sekitarnya. */
  'aria-label'?: string;
};

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, arrow = false, 'aria-label': label = title }: Props) {
  const inactive = disabled || loading;
  const color = variant === 'secondary' ? colors.primaryDark : colors.white;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-busy={loading}
      aria-disabled={inactive}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles[`${variant}Pressed`],
        disabled && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          <Text style={[styles.title, { color }]}>{title}</Text>
          {arrow && <Feather name="arrow-right" size={22} color={color} />}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    borderRadius: radius.button,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  primary: { backgroundColor: colors.primaryDark, boxShadow: '0 4px 12px rgba(7, 91, 54, 0.18)' },
  primaryPressed: { backgroundColor: colors.primaryPressed, transform: [{ scale: 0.985 }] },
  secondary: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.primaryDark },
  secondaryPressed: { backgroundColor: colors.greenLight },
  danger: { backgroundColor: colors.error },
  dangerPressed: { opacity: 0.85 },
  disabled: { opacity: 0.55 },
  title: { fontFamily: fonts.heading, fontSize: 16, lineHeight: 24 },
});

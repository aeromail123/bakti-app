import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Dibaca oleh pembaca layar. */
  label: string;
  /** Teks yang terlihat. Menekannya ikut mencentang. */
  children: string;
  /** Tautan setelah teks. Dipisah agar membuka dokumen tidak ikut mencentang persetujuan. */
  link?: ReactNode;
  error?: string;
};

export function Checkbox({ checked, onChange, label, children, link, error }: Props) {
  const toggle = () => onChange(!checked);
  return (
    <View>
      <View style={styles.row}>
        <Pressable role="checkbox" aria-label={label} aria-checked={checked} onPress={toggle} style={styles.target}>
          <View style={[styles.box, checked && styles.checked, Boolean(error) && styles.invalid]}>
            {checked && <Feather name="check" size={16} color={colors.white} />}
          </View>
        </Pressable>
        <Text variant="label" style={styles.label}>
          <Text variant="label" onPress={toggle} {...{ tabIndex: -1 }}>
            {children}
          </Text>
          {link && <> {link}</>}
        </Text>
      </View>
      {error && (
        <Text variant="helper" role="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  target: { width: 44, height: 44, marginLeft: -10, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.primary, borderColor: colors.primary },
  invalid: { borderColor: colors.error },
  label: { flexShrink: 1, paddingVertical: spacing.sm },
  error: { color: colors.error, marginLeft: 34 },
});

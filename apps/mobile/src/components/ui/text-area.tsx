import { useId, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = Omit<TextInputProps, 'style' | 'multiline'> & { label: string; error?: string; hint?: string; rows?: number };

/** Kolom teks panjang dengan label di atasnya. */
export function TextArea({ label, error, hint, rows = 4, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const messageId = useId();
  const message = error ?? hint;
  return (
    <View style={styles.wrapper}>
      <Text variant="label">{label}</Text>
      <TextInput
        multiline
        aria-label={label}
        {...{ 'aria-invalid': Boolean(error), 'aria-describedby': message ? messageId : undefined }}
        textAlignVertical="top"
        placeholderTextColor={colors.textSecondary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { minHeight: rows * 24 + spacing.lg * 2 }, focused && styles.focused, Boolean(error) && styles.invalid]}
        {...props}
      />
      {message && (
        <Text nativeID={messageId} variant="helper" role={error ? 'alert' : undefined} style={Boolean(error) && styles.error}>
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  input: {
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: radius.input,
    backgroundColor: colors.white,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  focused: { borderColor: colors.primary },
  invalid: { borderColor: colors.error },
  error: { color: colors.error },
});

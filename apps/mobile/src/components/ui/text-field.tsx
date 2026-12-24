import Feather from '@expo/vector-icons/Feather';
import { useId, useState, type ComponentProps, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { colors, fonts, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = Omit<TextInputProps, 'style' | 'placeholder' | 'secureTextEntry'> & {
  label: string;
  icon: ComponentProps<typeof Feather>['name'];
  error?: string;
  hint?: string;
  password?: boolean;
  ref?: Ref<TextInputInstance>;
};

/** Label tampil di dalam kolom, lalu pindah ke atas isian agar tetap terbaca saat mengetik. */
export function TextField({ label, icon, error, hint, password = false, ref, onFocus, onBlur, value, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const messageId = useId();
  const floating = focused || Boolean(value);
  // Selalu tampil: bila muncul-hilang mengikuti fokus, tata letak bergeser saat tombol ditekan dan klik meleset.
  const message = error ?? hint;

  return (
    <View>
      <View style={[styles.box, focused && styles.focused, Boolean(error) && styles.invalid]}>
        <Feather name={icon} size={22} color={error ? colors.error : colors.primary} />
        <View style={styles.inputArea}>
          {floating && (
            <Text style={styles.label} aria-hidden>
              {label}
            </Text>
          )}
          <TextInput
            ref={ref}
            value={value}
            aria-label={label}
            // Atribut berikut dibaca pembaca layar di web.
            {...{ 'aria-invalid': Boolean(error), 'aria-describedby': message ? messageId : undefined }}
            placeholder={floating ? undefined : label}
            placeholderTextColor={colors.textSecondary}
            secureTextEntry={password && !visible}
            autoCorrect={false}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={[styles.input, floating && styles.inputFloating]}
            {...props}
          />
        </View>
        {password && (
          <Pressable
            role="button"
            aria-label={`${visible ? 'Sembunyikan' : 'Tampilkan'} ${label.toLowerCase()}`}
            onPress={() => setVisible(!visible)}
            style={styles.toggle}>
            <Feather name={visible ? 'eye' : 'eye-off'} size={20} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
      {message && (
        <Text
          nativeID={messageId}
          variant="helper"
          role={error ? 'alert' : undefined}
          style={[styles.message, Boolean(error) && styles.error]}>
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: radius.input,
    backgroundColor: colors.white,
  },
  focused: { borderColor: colors.primary, boxShadow: '0 0 0 3px rgba(8, 122, 67, 0.16)' },
  invalid: { borderColor: colors.error },
  inputArea: { flex: 1, height: '100%', justifyContent: 'center' },
  label: { position: 'absolute', top: 7, left: 0, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  input: { height: '100%', padding: 0, fontFamily: fonts.regular, fontSize: 16, color: colors.text },
  inputFloating: { paddingTop: 20 },
  toggle: { width: 48, height: 48, marginRight: 4, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  message: { marginTop: 6, marginLeft: spacing.xs },
  error: { color: colors.error },
});

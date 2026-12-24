import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props = {
  label: string;
  options: readonly string[];
  /** Nomor pilihan, dimulai dari 0. */
  value: number | null;
  onChange: (index: number) => void;
  /** Bila diisi, jawaban benar ditampilkan dan pilihan terkunci. */
  correct?: number;
};

export function RadioGroup({ label, options, value, onChange, correct }: Props) {
  const locked = correct !== undefined;
  return (
    <View role="radiogroup" aria-label={label} style={styles.group}>
      {options.map((option, index) => {
        const selected = index === value;
        const right = index === correct;
        const wrong = locked && selected && !right;
        return (
          <Pressable
            key={index}
            role="radio"
            aria-checked={selected}
            aria-disabled={locked}
            aria-label={right ? `${option} (jawaban benar)` : wrong ? `${option} (jawabanmu)` : option}
            disabled={locked}
            onPress={() => onChange(index)}
            style={[styles.option, (selected || right) && styles.selected, wrong && styles.wrong]}>
            <Feather
              name={right ? 'check-circle' : wrong ? 'x-circle' : selected ? 'disc' : 'circle'}
              size={20}
              color={wrong ? colors.error : selected || right ? colors.primary : colors.inputBorder}
            />
            <Text style={styles.text}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.input,
    backgroundColor: colors.white,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.greenLight },
  wrong: { borderColor: colors.error, backgroundColor: colors.white },
  text: { flex: 1 },
});

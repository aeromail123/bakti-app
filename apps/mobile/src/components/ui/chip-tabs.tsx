import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Pilihan tab/filter berbentuk kapsul, dapat digeser bila tidak muat. */
export function ChipTabs<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <ScrollView horizontal role="tablist" aria-label={label} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="tab"
            aria-selected={selected}
            onPress={() => onChange(option.value)}
            style={[styles.chip, selected && styles.selected]}>
            <Text variant="label" style={selected && styles.selectedText}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, padding: spacing.xs },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  selected: { borderColor: colors.primaryDark, backgroundColor: colors.primaryDark },
  selectedText: { color: colors.white },
});

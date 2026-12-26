import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { Text } from './text';

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Turun ke baris berikutnya, bukan digeser. Untuk pilihan yang semuanya perlu terlihat. */
  wrap?: boolean;
};

/** Pilihan tab/filter berbentuk kapsul, dapat digeser bila tidak muat. */
export function ChipTabs<T extends string>({ label, options, value, onChange, wrap = false }: Props<T>) {
  const chips = options.map((option) => {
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
  });
  if (wrap) {
    return (
      <View role="tablist" aria-label={label} style={[styles.list, styles.wrap]}>
        {chips}
      </View>
    );
  }
  return (
    <ScrollView horizontal role="tablist" aria-label={label} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, padding: spacing.xs },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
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

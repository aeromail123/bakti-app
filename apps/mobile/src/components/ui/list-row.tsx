import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { IconBadge, type IconName } from './icon-badge';
import { Text } from './text';

type Props = { icon: IconName; title: string; description?: string; trailing?: ReactNode; onPress: () => void; link?: boolean };

export function ListRow({ icon, title, description, trailing, onPress, link = false }: Props) {
  return (
    <Pressable
      role={link ? 'link' : 'button'}
      aria-label={title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <IconBadge name={icon} />
      <View style={styles.text}>
        <Text variant="label">{title}</Text>
        {description && <Text variant="helper">{description}</Text>}
      </View>
      {trailing}
      <Feather name="chevron-right" size={20} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, padding: spacing.sm, borderRadius: radius.input },
  pressed: { backgroundColor: colors.greenLight },
  text: { flex: 1, minWidth: 0 },
});

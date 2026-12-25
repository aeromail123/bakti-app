import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/constants/theme';

import { IconBadge, type IconName } from './icon-badge';
import { Text } from './text';

/** Kisi tombol pintas yang jumlah kolomnya mengikuti lebar layar. */
export function TileGrid({ children }: { children: ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

type Props = { href: Href; icon: IconName; title: string; description?: string; /** Ringkas: tiga tombol muat di layar HP. */ compact?: boolean };

export function Tile({ href, icon, title, description, compact = false }: Props) {
  return (
    <Link href={href} asChild>
      <Pressable aria-label={title} style={StyleSheet.flatten([styles.tile, compact ? styles.compact : styles.regular])}>
        <IconBadge name={icon} size={compact ? 44 : 56} />
        <Text variant="label" style={styles.center}>
          {title}
        </Text>
        {description && (
          <Text variant="helper" style={styles.center}>
            {description}
          </Text>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    flexGrow: 1,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    boxShadow: shadows.card,
  },
  regular: { flexBasis: 136, minHeight: 148, padding: spacing.lg },
  compact: { flexBasis: 84, minHeight: 104, padding: spacing.sm },
  center: { textAlign: 'center' },
});

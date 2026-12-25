import Feather from '@expo/vector-icons/Feather';
import { Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/text';
import { colors, fonts, radius, spacing } from '@/constants/theme';

import { isActive, type NavItem } from './nav-items';

/** `stacked`: ikon di atas label pendek (menu bawah). `inline`: ikon di samping label, di atas latar hijau tua (menu samping). */
export function NavLink({ item, layout }: { item: NavItem; layout: 'stacked' | 'inline' }) {
  const active = isActive(usePathname(), item);
  const inline = layout === 'inline';
  const color = inline ? colors.white : active ? colors.primaryDark : colors.textSecondary;
  return (
    <Link href={item.href} asChild>
      <Pressable
        aria-label={item.label}
        {...{ 'aria-current': active ? 'page' : undefined }}
        style={StyleSheet.flatten([styles.link, inline ? styles.inline : styles.stacked, active && (inline ? styles.inlineActive : styles.active)])}>
        <Feather name={item.icon} size={inline ? 20 : 22} color={color} />
        <Text
          numberOfLines={1}
          style={[inline ? styles.inlineLabel : styles.stackedLabel, { color }, active && styles.activeLabel]}>
          {inline ? item.label : item.short}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: { alignItems: 'center', borderRadius: radius.input },
  stacked: { justifyContent: 'center', gap: 2, minHeight: 56, paddingHorizontal: spacing.xs },
  inline: { flexDirection: 'row', gap: spacing.md, minHeight: 48, paddingHorizontal: spacing.lg },
  active: { backgroundColor: colors.greenLight },
  inlineActive: { backgroundColor: colors.primary },
  stackedLabel: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  inlineLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
  activeLabel: { fontFamily: fonts.semibold },
});

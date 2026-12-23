import { Link, type LinkProps } from 'expo-router';
import { StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';

export function TextLink({ style, ...props }: LinkProps) {
  return <Link style={[styles.link, style]} {...props} />;
}

const styles = StyleSheet.create({
  link: { fontFamily: fonts.semibold, color: colors.primary, textDecorationLine: 'underline' },
});

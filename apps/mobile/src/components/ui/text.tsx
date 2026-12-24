import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { colors, fonts } from '@/constants/theme';

type Variant = 'title' | 'subheading' | 'body' | 'label' | 'helper' | 'caption';
type Props = TextProps & { variant?: Variant };

const HEADING_LEVEL: Partial<Record<Variant, number>> = { title: 1, subheading: 2 };

export function Text({ variant = 'body', style, ...props }: Props) {
  const level = HEADING_LEVEL[variant];
  const heading = level ? ({ role: 'heading', 'aria-level': level } as const) : null;
  return <RNText {...heading} style={[styles[variant], style]} {...props} />;
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: 24, lineHeight: 32, color: colors.primaryDark },
  subheading: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 24, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.text },
  helper: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
});

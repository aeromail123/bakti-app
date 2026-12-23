import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { colors, fonts } from '@/constants/theme';

type Variant = 'title' | 'body' | 'label' | 'helper';
type Props = TextProps & { variant?: Variant };

export function Text({ variant = 'body', style, ...props }: Props) {
  const heading = variant === 'title' ? ({ role: 'heading', 'aria-level': 1 } as const) : null;
  return <RNText {...heading} style={[styles[variant], style]} {...props} />;
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 33, color: colors.primaryDark },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.text },
  helper: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
});

import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { APP_NAME } from '@/constants/brand';
import { colors, fonts } from '@/constants/theme';

import { LogoMark } from './logo-mark';

type Props = {
  /** Tinggi simbol B. */
  size: number;
  direction?: 'vertical' | 'horizontal';
  color?: string;
};

export function Logo({ size, direction = 'vertical', color = colors.logo }: Props) {
  const vertical = direction === 'vertical';
  const fontSize = size * (vertical ? 0.4 : 0.56);
  return (
    <View role="img" aria-label="BAKTI-QU" style={[styles.logo, !vertical && styles.horizontal, { gap: size * (vertical ? 0.1 : 0.22) }]}>
      <LogoMark size={size} color={color} />
      <Text aria-hidden allowFontScaling={false} style={[styles.name, { color, fontSize, lineHeight: fontSize * 1.25 }]}>
        {APP_NAME}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center' },
  horizontal: { flexDirection: 'row' },
  name: { fontFamily: fonts.headingBold },
});

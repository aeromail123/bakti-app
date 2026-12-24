import { Image, StyleSheet, View } from 'react-native';

import emblem from '@/assets/images/logo-emblem.webp';
import wordmark from '@/assets/images/logo-wordmark.webp';

/** Logo BAKTI-QU. `width` adalah ukuran dasar logo: simbol sedikit lebih kecil, tulisan 1,4 kalinya. */
export function Logo({ width }: { width: number }) {
  const emblemWidth = width * 0.96;
  const wordmarkWidth = width * 1.4;
  return (
    <View role="img" aria-label="BAKTI-QU" style={styles.logo}>
      <Image source={emblem} style={{ width: emblemWidth, height: emblemWidth * (673 / 709) }} />
      <Image source={wordmark} style={{ width: wordmarkWidth, height: wordmarkWidth * (98 / 640), marginTop: width * 0.03 }} />
    </View>
  );
}

const styles = StyleSheet.create({ logo: { alignItems: 'center' } });

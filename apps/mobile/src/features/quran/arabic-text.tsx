import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { useFonts } from 'expo-font';
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors } from '@/constants/theme';

/** Font mushaf hanya diunduh saat halaman Al-Qur'an dibuka. */
export function useArabicFont() {
  const [loaded, error] = useFonts({ AmiriQuran_400Regular });
  return loaded || error !== null;
}

type Props = { size: number; center?: boolean; color?: string; children: ReactNode };

/** Teks Arab kanan ke kiri dengan jarak baris yang cukup untuk harakat. */
export function ArabicText({ size, center = false, color = colors.text, children }: Props) {
  return (
    <Text {...{ lang: 'ar', dir: 'rtl' }} style={[styles.text, { fontSize: size, lineHeight: size * 2.2, color }, center && styles.center]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: 'AmiriQuran_400Regular', textAlign: 'right', writingDirection: 'rtl' },
  center: { textAlign: 'center' },
});

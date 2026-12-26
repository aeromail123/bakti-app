import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, contentWidth, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/lib/use-breakpoint';

import { BackButton } from './back-button';
import { Text } from './text';

type Props = {
  title?: string;
  subtitle?: string;
  /** Menampilkan tombol kembali; nilainya adalah halaman tujuan bila tidak ada riwayat. */
  back?: Href;
  width?: keyof typeof contentWidth;
  /** Tetap terlihat di bawah saat halaman digulir. */
  footer?: ReactNode;
  children: ReactNode;
};

/** Kerangka halaman setelah masuk: judul, batas lebar, area aman, dan gulir. */
export function Screen({ title, subtitle, back, width = 'page', footer, children }: Props) {
  const insets = useSafeAreaInsets();
  const mobile = useBreakpoint() === 'mobile';
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top }}>
        <View style={[styles.content, { maxWidth: contentWidth[width] + 64, padding: mobile ? spacing.lg : spacing.xxl }]}>
          {title && (
            <View style={styles.header}>
              {back && <BackButton fallback={back} />}
              <View style={styles.flex}>
                <Text variant="title">{title}</Text>
                {subtitle && <Text variant="helper">{subtitle}</Text>}
              </View>
            </View>
          )}
          {children}
        </View>
      </ScrollView>
      {footer}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', gap: spacing.xl, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});

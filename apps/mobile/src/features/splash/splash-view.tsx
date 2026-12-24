import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { CornerDecor, Waves } from '@/components/brand/waves';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { APP_NAME, TAGLINE } from '@/constants/brand';
import { colors, spacing } from '@/constants/theme';

/** Splash di dalam aplikasi: tampil selama sesi diperiksa, atau saat pemeriksaan gagal. */
export function SplashView({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const { width, height } = useWindowDimensions();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 450, useNativeDriver: false }).start();
  }, [opacity]);

  return (
    <View style={styles.screen}>
      <CornerDecor size={Math.min(320, width * 0.6, height * 0.4)} />
      <SafeAreaView style={styles.content}>
        <Animated.View style={[styles.brand, { opacity }]}>
          <Logo size={Math.min(136, height * 0.2)} />
          <Text style={styles.tagline}>{TAGLINE}</Text>
        </Animated.View>
        <View style={styles.status} aria-live="polite">
          {failed ? (
            <>
              <Text style={styles.center}>Belum bisa terhubung. Periksa koneksi internetmu.</Text>
              <Button title="Coba lagi" onPress={onRetry} />
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text variant="helper" style={styles.center}>
                Menyiapkan {APP_NAME} untukmu…
              </Text>
            </>
          )}
        </View>
      </SafeAreaView>
      <Waves height={Math.min(200, height * 0.2)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { flex: 1, alignItems: 'center' },
  brand: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  tagline: { textAlign: 'center', color: colors.text },
  status: { minHeight: 100, justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  center: { textAlign: 'center' },
});

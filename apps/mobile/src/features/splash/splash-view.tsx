import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import scene from '@/assets/images/scene-family.webp';
import { Logo } from '@/components/brand/logo';
import { Waves } from '@/components/brand/waves';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { APP_NAME, TAGLINE } from '@/constants/brand';
import { colors, spacing } from '@/constants/theme';

const SCENE_RATIO = 644 / 852;
const STATUS_HEIGHT = 136;
const MIN_SCENE_HEIGHT = 120;

/** Splash di dalam aplikasi: tampil selama sesi diperiksa, atau saat pemeriksaan gagal. */
export function SplashView({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 450, useNativeDriver: false }).start();
  }, [opacity]);

  // Logo, tagline, dan status didahulukan; ilustrasi memakai sisa tinggi layar dan
  // disembunyikan bila sisanya terlalu sempit (mis. HP posisi mendatar).
  const wavesHeight = Math.min(110, height * 0.12);
  const logoWidth = Math.min(200, width * 0.44, height * 0.2);
  const brandHeight = logoWidth * 1.2 + 84;
  const freeHeight = height - insets.top - insets.bottom - wavesHeight - brandHeight - STATUS_HEIGHT;
  const sceneHeight = Math.min(height * 0.42, freeHeight, Math.min(width, 640) * SCENE_RATIO);

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.content}>
        <Animated.View style={[styles.brand, { opacity }]}>
          <Logo width={logoWidth} />
          <Text style={styles.tagline}>{TAGLINE}</Text>
        </Animated.View>
        {sceneHeight >= MIN_SCENE_HEIGHT && (
          <Image
            source={scene}
            aria-label="Ilustrasi ayah, ibu, dan anak membaca buku bersama"
            style={[styles.scene, { width: sceneHeight / SCENE_RATIO, height: sceneHeight }]}
          />
        )}
        <View style={styles.status} aria-live="polite">
          {failed ? (
            <>
              <Text style={styles.center}>Belum bisa terhubung. Periksa koneksi internetmu.</Text>
              <Button title="Coba lagi" onPress={onRetry} />
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.center}>Menyiapkan {APP_NAME} untukmu…</Text>
            </>
          )}
        </View>
      </SafeAreaView>
      <Waves height={wavesHeight} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { flex: 1, alignItems: 'center' },
  brand: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  tagline: { textAlign: 'center', color: colors.primaryDark },
  scene: { borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  status: { minHeight: STATUS_HEIGHT, justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  center: { textAlign: 'center', color: colors.primaryDark },
});

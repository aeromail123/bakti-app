import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import familyScene from '@/assets/images/scene-family.webp';
import readingScene from '@/assets/images/scene-family-reading.webp';
import mosqueScene from '@/assets/images/scene-mosque.webp';
import { Logo } from '@/components/brand/logo';
import { Waves } from '@/components/brand/waves';
import { Text } from '@/components/ui/text';
import { TAGLINE } from '@/constants/brand';
import { breakpoints, colors, radius, spacing } from '@/constants/theme';

const FAMILY_SCENE_RATIO = 644 / 852;
const DESKTOP_WAVES_HEIGHT = 90;
/** Tagline (54) + jarak antar elemen + ruang kosong minimum di atas dan bawah logo. */
const DESKTOP_BRAND_SPACING = 134;

/** Ilustrasi kepala halaman. `overlap` = bagian bawah gambar yang tertutup kartu form. */
const HEADERS = {
  mosque: { source: mosqueScene, ratio: 172 / 541, overlap: 0.24, logo: 132, tagline: true },
  family: { source: readingScene, ratio: 296 / 540, overlap: 0.15, logo: 92, tagline: false },
} as const;

type Props = {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  header?: keyof typeof HEADERS;
  showBack?: boolean;
};

/**
 * Kerangka semua layar autentikasi.
 * Mobile: satu kolom penuh. Tablet: kartu di tengah. Desktop: identitas BAKTI di kiri, form di kanan.
 */
export function AuthLayout({ title, subtitle, children, header = 'mosque', showBack = false }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= breakpoints.desktop;
  const isTablet = width >= breakpoints.tablet && !isDesktop;

  const form = (
    <View style={styles.form}>
      <View style={styles.heading}>
        <Text variant="title" style={styles.center}>
          {title}
        </Text>
        <Text style={[styles.center, styles.subtitle]}>{subtitle}</Text>
      </View>
      {children}
    </View>
  );

  if (isDesktop) {
    // Ilustrasi memakai sisa tinggi panel agar logo tidak terpotong di layar laptop yang pendek.
    const logoWidth = Math.min(190, height * 0.2);
    const freeHeight = height - logoWidth * 1.2 - DESKTOP_WAVES_HEIGHT - DESKTOP_BRAND_SPACING;
    const sceneHeight = Math.min(height * 0.5, freeHeight, Math.min(width * 0.46, 660) * FAMILY_SCENE_RATIO);
    return (
      <View style={styles.desktop}>
        <View style={styles.brandPanel}>
          <View style={styles.brandContent}>
            <Logo width={logoWidth} />
            <Text style={[styles.center, styles.desktopTagline]}>{TAGLINE}</Text>
          </View>
          {sceneHeight >= 120 && (
            <Image
              source={familyScene}
              aria-label="Ilustrasi ayah, ibu, dan anak membaca buku bersama"
              style={[styles.brandScene, { width: sceneHeight / FAMILY_SCENE_RATIO, height: sceneHeight }]}
            />
          )}
          <Waves height={DESKTOP_WAVES_HEIGHT} />
        </View>
        <ScrollView style={styles.formPanel} contentContainerStyle={styles.formPanelContent} keyboardShouldPersistTaps="handled">
          {showBack && <BackButton style={styles.desktopBack} />}
          {form}
        </ScrollView>
      </View>
    );
  }

  const shellWidth = isTablet ? 600 : width;
  const { source, ratio, overlap, logo, tagline } = HEADERS[header];
  const sceneHeight = shellWidth * ratio;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <ScrollView
        style={[styles.flex, { backgroundColor: isTablet ? colors.greenLight : colors.cream }]}
        contentContainerStyle={[styles.scroll, isTablet && styles.tabletScroll]}
        keyboardShouldPersistTaps="handled">
        <View style={[styles.shell, isTablet ? styles.tabletShell : styles.flexGrow, { width: shellWidth }]}>
          <View style={[styles.header, { paddingTop: insets.top + (header === 'mosque' ? spacing.xxl : spacing.lg) }]}>
            <Logo width={logo} />
            {tagline && <Text style={[styles.center, styles.tagline]}>{TAGLINE}</Text>}
            <Image aria-hidden source={source} style={{ width: shellWidth, height: sceneHeight }} />
          </View>
          {showBack && <BackButton style={[styles.back, { top: insets.top + spacing.lg }]} />}
          <View style={[styles.card, { marginTop: -sceneHeight * overlap }]}>
            {form}
            <View style={styles.flexGrow} />
            <Waves />
          </View>
          <View style={{ height: insets.bottom, backgroundColor: colors.waveDark }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function BackButton({ style }: { style: object }) {
  const router = useRouter();
  return (
    <Pressable
      role="button"
      aria-label="Kembali"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))}
      style={({ pressed }) => [styles.backButton, style, pressed && { backgroundColor: colors.greenLight }]}>
      <Feather name="arrow-left" size={22} color={colors.primaryDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexGrow: { flexGrow: 1 },
  center: { textAlign: 'center' },
  scroll: { flexGrow: 1 },
  tabletScroll: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl },
  shell: { backgroundColor: colors.cream },
  tabletShell: { borderRadius: radius.card, overflow: 'hidden', boxShadow: '0 12px 40px rgba(7, 91, 54, 0.12)' },
  header: { alignItems: 'center' },
  tagline: { marginTop: spacing.sm, fontSize: 15, lineHeight: 22, color: colors.primaryDark },
  card: {
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingTop: spacing.xl,
  },
  form: { width: '100%', maxWidth: 480, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
  heading: { gap: spacing.xs, marginBottom: spacing.xs },
  subtitle: { color: colors.textSecondary },
  back: { position: 'absolute', left: spacing.lg },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    boxShadow: '0 2px 10px rgba(7, 91, 54, 0.12)',
  },
  desktop: { flex: 1, flexDirection: 'row', backgroundColor: colors.cream },
  brandPanel: { flex: 1, alignItems: 'center', backgroundColor: colors.cream, borderRightWidth: 1, borderColor: colors.border },
  brandContent: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  desktopTagline: { fontSize: 18, lineHeight: 27, color: colors.primaryDark },
  brandScene: { borderRadius: 40, marginBottom: spacing.lg },
  formPanel: { flex: 1, backgroundColor: colors.white },
  formPanelContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl },
  desktopBack: { position: 'absolute', top: spacing.xl, left: spacing.xl },
});
